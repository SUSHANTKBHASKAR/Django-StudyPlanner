import json
from unittest.mock import patch
from django.test import TestCase, Client, override_settings
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.urls import reverse
from accounts.models import StudentProfile
from tracker.models import StudyStreak


@override_settings(GOOGLE_CLIENT_ID='mock-google-client-id-12345.apps.googleusercontent.com')
class GoogleAuthIntegrationTests(TestCase):
    """
    Comprehensive test suite for StudyAI Google OAuth / GIS ID-token authentication.
    Validates token verification, new registrations, existing account handling,
    password preservation, session persistence, logout, and protected route access.
    """

    def setUp(self):
        self.client = Client()
        self.google_endpoint = reverse('api:auth_google')
        self.me_endpoint = reverse('api:auth_me')
        self.logout_endpoint = reverse('api:auth_logout')

    def test_missing_token_returns_400(self):
        """Request without an ID token or credential should be rejected with 400."""
        response = self.client.post(self.google_endpoint, data={}, content_type='application/json')
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertIn('required', data['error'].lower())

    @override_settings(GOOGLE_CLIENT_ID='')
    def test_missing_client_id_configuration_returns_503(self):
        """When GOOGLE_CLIENT_ID is not configured, server should return 503 with helpful error."""
        with patch.dict('os.environ', {'GOOGLE_CLIENT_ID': ''}):
            response = self.client.post(
                self.google_endpoint,
                data=json.dumps({'id_token': 'dummy-token'}),
                content_type='application/json'
            )
            self.assertEqual(response.status_code, 503)
            data = response.json()
            self.assertFalse(data['success'])
            self.assertIn('not configured', data['error'].lower())

    @patch('api.views.id_token.verify_oauth2_token')
    def test_invalid_token_signature_returns_400(self, mock_verify):
        """Invalid token signature or malformed JWT should return 400."""
        mock_verify.side_effect = ValueError('Invalid token signature')

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'malformed.invalid.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertIn('verification failed', data['error'].lower())

    @patch('api.views.id_token.verify_oauth2_token')
    def test_expired_token_returns_400(self, mock_verify):
        """Expired Google ID token should return 400."""
        mock_verify.side_effect = ValueError('Token used too late (expired)')

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'expired.jwt.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertIn('expired', data['error'].lower())

    @patch('api.views.id_token.verify_oauth2_token')
    def test_invalid_issuer_returns_400(self, mock_verify):
        """Tokens not issued by accounts.google.com should be rejected."""
        mock_verify.return_value = {
            'iss': 'https://untrusted-issuer.com',
            'email': 'student@university.edu',
            'email_verified': True,
            'name': 'Alex Morgan'
        }

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'valid.looking.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertIn('invalid token issuer', data['error'].lower())

    @patch('api.views.id_token.verify_oauth2_token')
    def test_unverified_email_returns_400(self, mock_verify):
        """Google accounts with unverified emails must be blocked."""
        mock_verify.return_value = {
            'iss': 'accounts.google.com',
            'email': 'unverified@gmail.com',
            'email_verified': False,
            'name': 'Unverified User'
        }

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'unverified.email.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertIn('not been verified', data['error'].lower())

    @patch('api.views.id_token.verify_oauth2_token')
    def test_inactive_account_returns_403(self, mock_verify):
        """Deactivated accounts cannot authenticate via Google."""
        inactive_user = User.objects.create_user(
            username='inactive_student',
            email='deactivated@university.edu',
            password='SomePassword123!',
            is_active=False
        )

        mock_verify.return_value = {
            'iss': 'accounts.google.com',
            'email': 'deactivated@university.edu',
            'email_verified': True,
            'name': 'Deactivated Student'
        }

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'mock.valid.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 403)
        data = response.json()
        self.assertFalse(data['success'])
        self.assertIn('deactivated', data['error'].lower())

    @patch('api.views.id_token.verify_oauth2_token')
    def test_new_google_user_registration(self, mock_verify):
        """New Google users get registered with unusable password, StudentProfile and StudyStreak."""
        email = 'new.scholar@gmail.com'
        mock_verify.return_value = {
            'iss': 'https://accounts.google.com',
            'email': email,
            'email_verified': True,
            'given_name': 'Eleanor',
            'family_name': 'Vance',
            'name': 'Eleanor Vance',
            'sub': '1234567890'
        }

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'fresh.valid.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['user']['email'], email)
        self.assertEqual(data['redirect_url'], '/app')

        # Verify DB records
        user = User.objects.get(email=email)
        self.assertEqual(user.first_name, 'Eleanor')
        self.assertEqual(user.last_name, 'Vance')
        self.assertFalse(user.has_usable_password(), "OAuth users must have unusable password set")

        # Verify StudentProfile exists
        self.assertTrue(StudentProfile.objects.filter(user=user).exists())
        self.assertEqual(StudentProfile.objects.filter(user=user).count(), 1)

        # Verify StudyStreak exists
        self.assertTrue(StudyStreak.objects.filter(user=user).exists())
        self.assertEqual(StudyStreak.objects.filter(user=user).count(), 1)

        # Verify Django session is active
        me_resp = self.client.get(self.me_endpoint)
        self.assertEqual(me_resp.status_code, 200)
        self.assertTrue(me_resp.json()['authenticated'])
        self.assertEqual(me_resp.json()['user']['email'], email)

    @patch('api.views.id_token.verify_oauth2_token')
    def test_existing_google_user_login_no_duplicates(self, mock_verify):
        """Existing Google users log in seamlessly without duplicate profiles or streaks."""
        email = 'returning.scholar@gmail.com'
        existing_user = User.objects.create_user(
            username='returning_scholar',
            email=email,
            first_name='Returning',
            last_name='Scholar'
        )
        existing_user.set_unusable_password()
        existing_user.save()

        profile, _ = StudentProfile.objects.get_or_create(user=existing_user)
        streak, _ = StudyStreak.objects.get_or_create(user=existing_user)

        mock_verify.return_value = {
            'iss': 'accounts.google.com',
            'email': email,
            'email_verified': True,
            'name': 'Returning Scholar',
            'given_name': 'Returning',
            'family_name': 'Scholar'
        }

        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'credential': 'returning.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data['success'])

        # Verify no duplicate users or profiles created
        self.assertEqual(User.objects.filter(email=email).count(), 1)
        self.assertEqual(StudentProfile.objects.filter(user=existing_user).count(), 1)
        self.assertEqual(StudyStreak.objects.filter(user=existing_user).count(), 1)

    @patch('api.views.id_token.verify_oauth2_token')
    def test_existing_password_user_password_preserved(self, mock_verify):
        """Existing email/password accounts can log in with Google WITHOUT overwriting their password."""
        email = 'dual.student@university.edu'
        password = 'OriginalSecurePassword123!'

        user = User.objects.create_user(
            username='dualstudent',
            email=email,
            password=password,
            first_name='Dual',
            last_name='Student'
        )

        mock_verify.return_value = {
            'iss': 'https://accounts.google.com',
            'email': email,
            'email_verified': True,
            'name': 'Dual Student'
        }

        # Google login
        response = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'dual.token'}),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)

        # Refresh user from DB
        user.refresh_from_db()
        self.assertTrue(user.has_usable_password(), "Existing password must NOT be wiped out")

        # Verify user can STILL authenticate with original password!
        authenticated_user = authenticate(username='dualstudent', password=password)
        self.assertIsNotNone(authenticated_user, "Password authentication must still succeed")
        self.assertEqual(authenticated_user.email, email)

    @patch('api.views.id_token.verify_oauth2_token')
    def test_session_persistence_and_logout(self, mock_verify):
        """Tests session persistence across requests and proper logout."""
        email = 'session.test@gmail.com'
        mock_verify.return_value = {
            'iss': 'accounts.google.com',
            'email': email,
            'email_verified': True,
            'given_name': 'Session',
            'family_name': 'Tester'
        }

        # 1. Login with Google
        login_resp = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'session.token'}),
            content_type='application/json'
        )
        self.assertEqual(login_resp.status_code, 200)

        # 2. Check session persistence (simulates page refresh)
        me_resp = self.client.get(self.me_endpoint)
        self.assertEqual(me_resp.status_code, 200)
        self.assertTrue(me_resp.json()['authenticated'])
        self.assertEqual(me_resp.json()['user']['email'], email)

        # 3. Logout
        logout_resp = self.client.post(self.logout_endpoint)
        self.assertEqual(logout_resp.status_code, 200)

        # 4. Check unauthenticated after logout
        me_after_logout = self.client.get(self.me_endpoint)
        self.assertEqual(me_after_logout.status_code, 200)
        self.assertFalse(me_after_logout.json()['authenticated'])

    @patch('api.views.id_token.verify_oauth2_token')
    def test_protected_route_access(self, mock_verify):
        """Verifies that protected user session is unauthenticated prior to Google auth and authenticated afterwards."""
        # 1. Unauthenticated request to auth/me returns authenticated=False
        unauth_resp = self.client.get(self.me_endpoint)
        self.assertEqual(unauth_resp.status_code, 200)
        self.assertFalse(unauth_resp.json()['authenticated'])
        self.assertIsNone(unauth_resp.json()['user'])

        # 2. Authenticate via Google
        mock_verify.return_value = {
            'iss': 'https://accounts.google.com',
            'email': 'protected.student@gmail.com',
            'email_verified': True,
            'given_name': 'Protected',
            'family_name': 'Student'
        }
        auth_resp = self.client.post(
            self.google_endpoint,
            data=json.dumps({'id_token': 'protected.token'}),
            content_type='application/json'
        )
        self.assertEqual(auth_resp.status_code, 200)
        self.assertTrue(auth_resp.json()['success'])

        # 3. Request to auth/me now returns authenticated=True with the user data
        authed_resp = self.client.get(self.me_endpoint)
        self.assertEqual(authed_resp.status_code, 200)
        self.assertTrue(authed_resp.json()['authenticated'])
        self.assertEqual(authed_resp.json()['user']['email'], 'protected.student@gmail.com')

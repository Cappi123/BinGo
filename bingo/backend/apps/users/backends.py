from django.contrib.auth.backends import BaseBackend
from .models import User
import requests
from django.conf import settings

class SupabaseAuthBackend(BaseBackend):
    def authenticate(self, request, username=None, password=None, **kwargs):
        # username here is email in Supabase
        if username is None or password is None:
            return None
        
        # Call Supabase auth API to verify credentials
        response = requests.post(
            f"https://{settings.SUPABASE_PROJECT_REF}.supabase.co/auth/v1/token?grant_type=password",
            headers={"apikey": settings.SUPABASE_PUBLIC_ANON_KEY},
            json = {
                "email": username,
                "password": password
            }
        )
        print(response.status_code, response.text)
        
        if response.status_code != 200:
            # Invalid credentials
            return None
        
        # Successful sign-in, get user info
        data = response.json()
        user_email = data.get("user", {}).get("email")
        supabase_user_id = data.get("user", {}).get("id")

        if not user_email or not supabase_user_id:
            return None

        try:        
            user = User.objects.get(user_id=supabase_user_id)
        except User.DoesNotExist:
            return None

        if not user.is_active or not user.is_staff:
            return None

        return user

    def get_user(self, user_id):
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None

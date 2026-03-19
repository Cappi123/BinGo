from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
import uuid

class SupabaseUser(models.Model):
    """
    Mirror of Supabase auth.users table.
    """
    instance_id = models.UUIDField()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    aud = models.CharField(max_length=64)
    role = models.CharField(max_length=64)
    email = models.EmailField(max_length=255)
    encrypted_password = models.TextField()
    email_confirmed_at = models.DateTimeField(null=True, blank=True)
    invited_at = models.DateTimeField(null=True, blank=True)
    confirmation_token = models.TextField(blank=True)
    confirmation_sent_at = models.DateTimeField(null=True, blank=True)
    recovery_token = models.TextField(blank=True)
    recovery_sent_at = models.DateTimeField(null=True, blank=True)
    email_change_token_new = models.TextField(blank=True)
    email_change = models.CharField(max_length=255, blank=True)
    email_change_sent_at = models.DateTimeField(null=True, blank=True)
    last_sign_in_at = models.DateTimeField(null=True, blank=True)

    # Supabase stores JSONB for these:
    raw_app_meta_data = models.JSONField(default=dict, blank=True)
    raw_user_meta_data = models.JSONField(default=dict, blank=True)

    is_super_admin = models.BooleanField(null=True, blank=True)
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()
    phone = models.CharField(max_length=50, null=True, blank=True)
    phone_confirmed_at = models.DateTimeField(null=True, blank=True)
    phone_change = models.CharField(max_length=255, blank=True)
    phone_change_token = models.TextField(blank=True)
    phone_change_sent_at = models.DateTimeField(null=True, blank=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    email_change_token_current = models.TextField(blank=True)
    email_change_confirm_status = models.IntegerField(default=0)
    banned_until = models.DateTimeField(null=True, blank=True)
    reauthentication_token = models.TextField(blank=True)
    reauthentication_sent_at = models.DateTimeField(null=True, blank=True)
    is_sso_user = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    is_anonymous = models.BooleanField(default=False)

    class Meta:
        db_table = '"auth"."users"'
        managed = False  # Django won't create/migrate this table

    def __str__(self):
        return self.email

class User(AbstractBaseUser, PermissionsMixin):
    """
    Table for django specific user data, linked to SupabaseUser.
    """
    user = models.OneToOneField(SupabaseUser, on_delete=models.CASCADE, primary_key=True, editable=False)
    email = models.CharField(max_length=255, unique=True)  # Redundant but used for Django auth
    username = models.CharField(max_length=255, blank=True)
    avatar_url = models.URLField(blank=True)
    # https://docs.djangoproject.com/en/5.2/topics/auth/customizing/#:~:text=The%20Django%20admin%20is%20tightly%20coupled%20to%20the%20Django%20User%20object.
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    '''
    https://docs.djangoproject.com/en/5.2/ref/contrib/auth/#django.contrib.auth.models.User.is_authenticated
    Read-only attribute which is always True (as opposed to AnonymousUser.is_authenticated which is always False). 
    This is a way to tell if the user has been authenticated. 
    This does not imply any permissions and doesn't check if the user is active or has a valid session. 
    Even though normally you will check this attribute on request.user to find out whether it has been 
    populated by the AuthenticationMiddleware (representing the currently logged-in user), 
    you should know this attribute is True for any User instance.
    '''
    @property
    def is_authenticated(self):
        return True

    @property
    def is_anonymous(self):
        return False

    REQUIRED_FIELDS = ['is_active', 'is_staff', 'is_superuser']
    USERNAME_FIELD = 'email'

    class Meta:
        db_table = 'dusers'
        managed = False  # Django won't create/migrate this table

    def __str__(self):
        return f"{self.email} {self.user.id}"

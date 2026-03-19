from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BinViewSet

app_name = 'bins'

router = DefaultRouter()
router.register(r'bins', BinViewSet, basename='bin')

urlpatterns = [
    path('api/', include(router.urls)),
]
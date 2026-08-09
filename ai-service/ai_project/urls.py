from django.urls import path, include

urlpatterns = [
    path('api/', include('ai_app.urls')),
    path('', include('ai_app.urls')), # Allow root resolution as well
]

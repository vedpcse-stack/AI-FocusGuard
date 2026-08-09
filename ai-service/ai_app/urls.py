from django.urls import path
from . import views

urlpatterns = [
    path('detect-sleep/', views.detect_sleep, name='detect-sleep'),
    path('predict-focus/', views.predict_focus, name='predict-focus'),
    path('predict-productivity/', views.predict_productivity, name='predict-productivity'),
    path('train-model/', views.train_model, name='train-model'),
]

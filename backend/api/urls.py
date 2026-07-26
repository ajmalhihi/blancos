from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.register_view, name='register'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/profile/', views.profile_view, name='profile'),

    # Sneakers
    path('sneakers/', views.sneaker_list_view, name='sneaker-list'),
    path('sneakers/<int:pk>/', views.sneaker_detail_view, name='sneaker-detail'),

    # Cart
    path('cart/', views.cart_view, name='cart'),
    path('cart/item/', views.cart_add_item_view, name='cart-add-item'),
    path('cart/item/<int:item_id>/', views.cart_item_detail_view, name='cart-item-detail'),

    # Orders
    path('orders/', views.order_list_view, name='order-list'),
    path('orders/create/', views.order_create_view, name='order-create'),
    path('orders/<int:order_id>/status/', views.order_status_update_view, name='order-status-update'),

    # Admin
    path('admin/dashboard/', views.admin_dashboard_view, name='admin-dashboard'),
    path('admin/users/', views.admin_users_list_view, name='admin-users-list'),
]

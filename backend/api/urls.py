from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView, UserProfileView, VendorOnboardView, VendorProfileView,
    CategoryViewSet, ProductViewSet, ProductVariantViewSet, VendorOfferViewSet,
    CheckoutView, CustomerOrdersView, SellerOrdersView, FulfillOrderView,
    PayoutRequestView, AdminVendorApprovalsView, AdminPayoutApprovalsView, ReviewViewSet
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet)
router.register(r'products', ProductViewSet)
router.register(r'variants', ProductVariantViewSet)
router.register(r'offers', VendorOfferViewSet)
router.register(r'reviews', ReviewViewSet)

urlpatterns = [
    # Auth endpoints
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', UserProfileView.as_view(), name='profile'),
    
    # Vendor specific
    path('vendor/onboard/', VendorOnboardView.as_view(), name='vendor_onboard'),
    path('vendor/profile/', VendorProfileView.as_view(), name='vendor_profile'),
    path('vendor/orders/', SellerOrdersView.as_view(), name='vendor_orders'),
    path('vendor/orders/<int:pk>/fulfill/', FulfillOrderView.as_view(), name='vendor_orders_fulfill'),
    path('vendor/payouts/', PayoutRequestView.as_view(), name='vendor_payouts'),
    
    # Customer specific
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('customer/orders/', CustomerOrdersView.as_view(), name='customer_orders'),
    
    # Admin Specific
    path('admin/vendor-approvals/', AdminVendorApprovalsView.as_view(), name='admin_vendor_approvals_list'),
    path('admin/vendor-approvals/<int:pk>/', AdminVendorApprovalsView.as_view(), name='admin_vendor_approvals_action'),
    path('admin/payout-approvals/', AdminPayoutApprovalsView.as_view(), name='admin_payout_approvals_list'),
    path('admin/payout-approvals/<int:pk>/', AdminPayoutApprovalsView.as_view(), name='admin_payout_approvals_action'),

    # ViewSets router inclusion
    path('', include(router.urls)),
]

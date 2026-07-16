from rest_framework import status, viewsets, permissions, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db import transaction
from decimal import Decimal
from django.contrib.auth import get_user_model
from .models import Vendor, Category, Product, ProductVariant, VendorOffer, MasterOrder, VendorSubOrder, SubOrderItem, PayoutRequest, Review
from .serializers import (
    UserSerializer, VendorSerializer, CategorySerializer, ProductSerializer,
    ProductVariantSerializer, VendorOfferSerializer, MasterOrderSerializer,
    VendorSubOrderSerializer, PayoutRequestSerializer, ReviewSerializer
)

User = get_user_model()

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

class VendorOnboardView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        if hasattr(user, 'vendor_profile'):
            return Response({"detail": "User is already registered as a vendor."}, status=status.HTTP_400_BAD_REQUEST)

        # Onboard vendor
        serializer = VendorSerializer(data=request.data)
        if serializer.is_valid():
            with transaction.atomic():
                vendor = serializer.save(owner=user, status='pending')
                user.role = 'vendor'
                user.save()
            return Response(VendorSerializer(vendor).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VendorProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = VendorSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Vendor, owner=self.request.user)

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

class ProductVariantViewSet(viewsets.ModelViewSet):
    queryset = ProductVariant.objects.all()
    serializer_class = ProductVariantSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

class VendorOfferViewSet(viewsets.ModelViewSet):
    queryset = VendorOffer.objects.filter(is_active=True)
    serializer_class = VendorOfferSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        vendor = get_object_or_404(Vendor, owner=self.request.user)
        serializer.save(vendor=vendor)

class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        cart_items = request.data.get('items', [])
        shipping_address = request.data.get('shipping_address')

        if not cart_items or not shipping_address:
            return Response({"detail": "Invalid cart items or shipping address."}, status=status.HTTP_400_BAD_REQUEST)

        # Group items by vendor
        vendor_items = {}
        for item in cart_items:
            offer_id = item.get('offer_id')
            quantity = int(item.get('quantity', 1))

            offer = get_object_or_404(VendorOffer, id=offer_id, is_active=True)
            if offer.stock < quantity:
                return Response(
                    {"detail": f"Insufficient stock for {offer.variant.product.title} offered by {offer.vendor.store_name}."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            vendor_id = offer.vendor.id
            if vendor_id not in vendor_items:
                vendor_items[vendor_id] = []
            vendor_items[vendor_id].append((offer, quantity))

        # Create Master Order
        master_order = MasterOrder.objects.create(
            customer=request.user,
            total_amount=Decimal('0.00'),
            shipping_address=shipping_address,
            payment_status='paid' # Simulating payment success
        )

        grand_total = Decimal('0.00')

        # Create Vendor Sub-Orders
        for vendor_id, items in vendor_items.items():
            vendor = Vendor.objects.get(id=vendor_id)
            subtotal = Decimal('0.00')
            max_shipping_fee = Decimal('0.00')

            # Calculate item totals
            for offer, qty in items:
                subtotal += offer.price * qty
                # Take highest shipping fee as order package shipping fee
                if offer.shipping_fee > max_shipping_fee:
                    max_shipping_fee = offer.shipping_fee

            # Calculate commission (default 10%)
            commission_rate = vendor.commission_rate if vendor.commission_rate is not None else Decimal('10.00')
            commission_deducted = subtotal * (commission_rate / Decimal('100.00'))
            net_earnings = subtotal - commission_deducted

            # Create Sub Order
            sub_order = VendorSubOrder.objects.create(
                master_order=master_order,
                vendor=vendor,
                subtotal=subtotal,
                shipping_fee=max_shipping_fee,
                commission_deducted=commission_deducted,
                net_earnings=net_earnings,
                status='unfulfilled'
            )

            # Create Sub Order Items & decrement stock
            for offer, qty in items:
                SubOrderItem.objects.create(
                    sub_order=sub_order,
                    offer=offer,
                    quantity=qty,
                    price=offer.price
                )
                offer.stock -= qty
                offer.save()

            # Escrow earnings into Vendor's pending balance
            vendor.pending_balance += (net_earnings + max_shipping_fee)
            vendor.save()

            grand_total += (subtotal + max_shipping_fee)

        # Update Master Order total
        master_order.total_amount = grand_total
        master_order.save()

        return Response(MasterOrderSerializer(master_order).data, status=status.HTTP_201_CREATED)

class CustomerOrdersView(generics.ListAPIView):
    serializer_class = MasterOrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return MasterOrder.objects.filter(customer=self.request.user).order_by('-created_at')

class SellerOrdersView(generics.ListAPIView):
    serializer_class = VendorSubOrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        vendor = get_object_or_404(Vendor, owner=self.request.user)
        return VendorSubOrder.objects.filter(vendor=vendor).order_by('-master_order__created_at')

class FulfillOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        vendor = get_object_or_404(Vendor, owner=request.user)
        sub_order = get_object_or_404(VendorSubOrder, id=pk, vendor=vendor)

        status_update = request.data.get('status')
        carrier = request.data.get('carrier', '')
        tracking = request.data.get('tracking_number', '')

        if status_update not in ['shipped', 'delivered', 'returned']:
            return Response({"detail": "Invalid fulfillment status."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            sub_order.status = status_update
            if carrier:
                sub_order.carrier = carrier
            if tracking:
                sub_order.tracking_number = tracking
            sub_order.save()

            # If order delivered, release escrow pending balance to vendor available balance
            if status_update == 'delivered':
                released_amount = sub_order.net_earnings + sub_order.shipping_fee
                vendor.pending_balance -= released_amount
                vendor.balance += released_amount
                vendor.save()

        return Response(VendorSubOrderSerializer(sub_order).data)

class PayoutRequestView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        vendor = get_object_or_404(Vendor, owner=request.user)
        requests = PayoutRequest.objects.filter(vendor=vendor).order_by('-created_at')
        return Response(PayoutRequestSerializer(requests, many=True).data)

    def post(self, request):
        vendor = get_object_or_404(Vendor, owner=request.user)
        amount = Decimal(request.data.get('amount', 0))

        if amount <= 0 or amount > vendor.balance:
            return Response({"detail": "Invalid amount or insufficient available balance."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            payout = PayoutRequest.objects.create(
                vendor=vendor,
                amount=amount,
                status='pending'
            )
            vendor.balance -= amount
            vendor.save()

        return Response(PayoutRequestSerializer(payout).data, status=status.HTTP_201_CREATED)

class AdminVendorApprovalsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({"detail": "Unauthorized access."}, status=status.HTTP_403_FORBIDDEN)
        pending_vendors = Vendor.objects.filter(status='pending').order_by('created_at')
        return Response(VendorSerializer(pending_vendors, many=True).data)

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({"detail": "Unauthorized access."}, status=status.HTTP_403_FORBIDDEN)

        vendor = get_object_or_404(Vendor, id=pk)
        action = request.data.get('action') # 'approve' or 'suspend'/'reject'

        if action == 'approve':
            vendor.status = 'active'
        elif action in ['suspend', 'reject']:
            vendor.status = 'suspended'
        else:
            return Response({"detail": "Invalid action."}, status=status.HTTP_400_BAD_REQUEST)

        vendor.save()
        return Response(VendorSerializer(vendor).data)

class AdminPayoutApprovalsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({"detail": "Unauthorized access."}, status=status.HTTP_403_FORBIDDEN)
        pending_payouts = PayoutRequest.objects.filter(status='pending').order_by('created_at')
        return Response(PayoutRequestSerializer(pending_payouts, many=True).data)

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({"detail": "Unauthorized access."}, status=status.HTTP_403_FORBIDDEN)

        payout = get_object_or_404(PayoutRequest, id=pk)
        action = request.data.get('action') # 'approve' or 'decline'

        if payout.status != 'pending':
            return Response({"detail": "Payout request already processed."}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            if action == 'approve':
                payout.status = 'approved'
                payout.processed_at = timezone.now()
            elif action == 'decline':
                payout.status = 'declined'
                # refund the balance back to vendor
                vendor = payout.vendor
                vendor.balance += payout.amount
                vendor.save()
            else:
                return Response({"detail": "Invalid action."}, status=status.HTTP_400_BAD_REQUEST)

            payout.save()

        return Response(PayoutRequestSerializer(payout).data)

class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

    def get_queryset(self):
        queryset = Review.objects.all()
        product_id = self.request.query_params.get('product')
        if product_id is not None:
            queryset = queryset.filter(product_id=product_id)
        return queryset

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

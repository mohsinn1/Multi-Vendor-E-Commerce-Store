from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Vendor, Category, Product, ProductVariant, VendorOffer, MasterOrder, VendorSubOrder, SubOrderItem, PayoutRequest, Review

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'role', 'email_verified')
        read_only_fields = ('id', 'email_verified')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            role=validated_data.get('role', 'customer')
        )
        return user

class VendorSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source='owner.username', read_only=True)

    class Meta:
        model = Vendor
        fields = '__all__'
        read_only_fields = ('id', 'owner', 'balance', 'pending_balance', 'rating', 'created_at')

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = '__all__'

class VendorOfferSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source='vendor.store_name', read_only=True)
    variant_name = serializers.CharField(source='variant.name', read_only=True)
    product_title = serializers.CharField(source='variant.product.title', read_only=True)

    class Meta:
        model = VendorOffer
        fields = '__all__'

class ProductSerializer(serializers.ModelSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = '__all__'

class SubOrderItemSerializer(serializers.ModelSerializer):
    variant_name = serializers.CharField(source='offer.variant.name', read_only=True)
    product_title = serializers.CharField(source='offer.variant.product.title', read_only=True)

    class Meta:
        model = SubOrderItem
        fields = '__all__'

class VendorSubOrderSerializer(serializers.ModelSerializer):
    items = SubOrderItemSerializer(many=True, read_only=True)
    vendor_name = serializers.CharField(source='vendor.store_name', read_only=True)

    class Meta:
        model = VendorSubOrder
        fields = '__all__'

class MasterOrderSerializer(serializers.ModelSerializer):
    sub_orders = VendorSubOrderSerializer(many=True, read_only=True)

    class Meta:
        model = MasterOrder
        fields = '__all__'

class PayoutRequestSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source='vendor.store_name', read_only=True)

    class Meta:
        model = PayoutRequest
        fields = '__all__'
        read_only_fields = ('id', 'vendor', 'status', 'created_at', 'processed_at')

class ReviewSerializer(serializers.ModelSerializer):
    customer_username = serializers.CharField(source='customer.username', read_only=True)

    class Meta:
        model = Review
        fields = '__all__'
        read_only_fields = ('id', 'customer', 'created_at')

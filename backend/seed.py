import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'bazaar_backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from api.models import Vendor, Category, Product, ProductVariant, VendorOffer

User = get_user_model()

def seed():
    print("Seeding database...")
    
    # 1. Create Users
    admin_user, _ = User.objects.get_or_create(username='admin', email='admin@bazaar.com', role='admin')
    if _:
        admin_user.set_password('adminpass')
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        print("Created Admin User")

    vendor_user1, _ = User.objects.get_or_create(username='vendor_klay', email='klay@bazaar.com', role='vendor')
    if _:
        vendor_user1.set_password('vendorpass')
        vendor_user1.save()
        print("Created Vendor User 1")

    vendor_user2, _ = User.objects.get_or_create(username='vendor_forge', email='forge@bazaar.com', role='vendor')
    if _:
        vendor_user2.set_password('vendorpass')
        vendor_user2.save()
        print("Created Vendor User 2")

    customer_user, _ = User.objects.get_or_create(username='customer', email='customer@bazaar.com', role='customer')
    if _:
        customer_user.set_password('customerpass')
        customer_user.save()
        print("Created Customer User")

    # 2. Create Vendors
    v1, _ = Vendor.objects.get_or_create(
        owner=vendor_user1,
        defaults={
            'store_name': 'Studio Klay',
            'description': 'Artisanal Ceramics & Pottery. Handmade in small batches.',
            'status': 'active',
            'rating': 4.90
        }
    )
    if _:
        print("Created Vendor Studio Klay")

    v2, _ = Vendor.objects.get_or_create(
        owner=vendor_user2,
        defaults={
            'store_name': 'Forge & Foundry',
            'description': 'Utilitarian metalwares and heavy industrial lighting.',
            'status': 'active',
            'rating': 4.80
        }
    )
    if _:
        print("Created Vendor Forge & Foundry")

    # 3. Create Categories
    c_home, _ = Category.objects.get_or_create(name='Home & Ceramics', description='Pottery, ceramics, and home accents')
    c_fashion, _ = Category.objects.get_or_create(name='Fashion & Apparel', description='Heavy raw materials and utilitarian fits')
    c_lighting, _ = Category.objects.get_or_create(name='Lighting & Metals', description='Industrial lighting fixtures and ironworks')

    # 4. Create Products, Variants & Offers
    # Speckled Matte Mug (Studio Klay)
    p1, _ = Product.objects.get_or_create(
        title='Speckled Matte Mug',
        defaults={
            'description': 'A beautifully crafted stoneware mug with a raw matte finish. Handmade clay.',
            'category': c_home,
            'brand': 'Studio Klay',
            'attributes': {'material': 'Stoneware', 'handmade': 'Yes'}
        }
    )
    pv1, _ = ProductVariant.objects.get_or_create(product=p1, name='Default', defaults={'sku': 'ART-092'})
    VendorOffer.objects.get_or_create(
        variant=pv1,
        vendor=v1,
        defaults={'price': 34.00, 'stock': 120, 'shipping_fee': 5.00, 'shipping_time_days': 3}
    )

    # Pour Over Set (Studio Klay)
    p2, _ = Product.objects.get_or_create(
        title='Pour Over Set',
        defaults={
            'description': 'Stark black clay minimalist pour-over set. Includes dripper and server decanter.',
            'category': c_home,
            'brand': 'Studio Klay',
            'attributes': {'material': 'Black Clay', 'dishwasher_safe': 'Yes'}
        }
    )
    pv2, _ = ProductVariant.objects.get_or_create(product=p2, name='Default', defaults={'sku': 'ART-093'})
    VendorOffer.objects.get_or_create(
        variant=pv2,
        vendor=v1,
        defaults={'price': 85.00, 'stock': 50, 'shipping_fee': 8.00, 'shipping_time_days': 4}
    )

    # Raw Denim Chore Coat (Forge & Foundry)
    p3, _ = Product.objects.get_or_create(
        title='Raw Denim Chore Coat',
        defaults={
            'description': 'Heavy weight chore jacket featuring double stitching and reinforced copper rivets.',
            'category': c_fashion,
            'brand': 'Forge & Foundry',
            'attributes': {'material': 'Raw Denim', 'color': 'Indigo'}
        }
    )
    pv3, _ = ProductVariant.objects.get_or_create(product=p3, name='Medium', defaults={'sku': 'NVT-RDC-M'})
    VendorOffer.objects.get_or_create(
        variant=pv3,
        vendor=v2,
        defaults={'price': 210.00, 'stock': 30, 'shipping_fee': 10.00, 'shipping_time_days': 5}
    )

    # Brass Desk Lamp (Forge & Foundry)
    p4, _ = Product.objects.get_or_create(
        title='Brass Desk Lamp',
        defaults={
            'description': 'Utilitarian articulated brass desk lamp with solid heavy cast-iron base.',
            'category': c_lighting,
            'brand': 'Forge & Foundry',
            'attributes': {'material': 'Brass & Iron', 'height': '18 inches'}
        }
    )
    pv4, _ = ProductVariant.objects.get_or_create(product=p4, name='Articulated Brass', defaults={'sku': 'LMP-303'})
    VendorOffer.objects.get_or_create(
        variant=pv4,
        vendor=v2,
        defaults={'price': 85.00, 'stock': 15, 'shipping_fee': 12.00, 'shipping_time_days': 3}
    )

    print("Database seeding completed!")

if __name__ == '__main__':
    seed()

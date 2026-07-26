from django.core.management.base import BaseCommand
from api.models import User, Sneaker, Cart

class Command(BaseCommand):
    help = 'Seeds initial database for BLANCOS sneaker store'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.NOTICE('Seeding database...'))

        # Create Admin user
        admin_email = 'admin@blancos.com'
        if not User.objects.filter(email=admin_email).exists():
            admin = User.objects.create_superuser(
                email=admin_email,
                name='Blancos Admin',
                password='admin123'
            )
            Cart.objects.get_or_create(user=admin)
            self.stdout.write(self.style.SUCCESS('Admin user created (admin@blancos.com / admin123)'))
        else:
            self.stdout.write('Admin user already exists.')

        # Create Demo User
        user_email = 'user@blancos.com'
        if not User.objects.filter(email=user_email).exists():
            user = User.objects.create_user(
                email=user_email,
                name='Alex Mercer',
                password='user123',
                role='USER'
            )
            Cart.objects.get_or_create(user=user)
            self.stdout.write(self.style.SUCCESS('Demo user created (user@blancos.com / user123)'))
        else:
            self.stdout.write('Demo user already exists.')

        # Initial Sneaker Data
        sneakers_data = [
            {
                'name': 'Air Jordan 1 Retro High OG "Chicago"',
                'brand': 'Jordan',
                'description': 'The legendary high-top silhouette in iconic white, red, and black colorway. Premium leather craftsmanship with encapsulated Air cushioning.',
                'price': 220.00,
                'image_url': 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
                'stock': 15,
                'is_available': True
            },
            {
                'name': 'Nike Dunk Low "Panda"',
                'brand': 'Nike',
                'description': 'Classic 80s basketball sneaker with smooth white leather upper, black contrast overlays, and lightweight responsive foam midsole.',
                'price': 145.00,
                'image_url': 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7, 8, 8.5, 9, 9.5, 10, 11],
                'stock': 20,
                'is_available': True
            },
            {
                'name': 'Adidas Yeezy Boost 350 V2 "Onyx"',
                'brand': 'Adidas',
                'description': 'Monochromatic black re-engineered Primeknit upper paired with full-length Boost technology inside a semi-translucent midsole TPU cage.',
                'price': 230.00,
                'image_url': 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1000&q=80',
                'sizes': [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5],
                'stock': 12,
                'is_available': True
            },
            {
                'name': 'New Balance 550 "White Grey"',
                'brand': 'New Balance',
                'description': 'Retro basketball court classic featuring a streamlined silhouette, white leather construction, and classic retro New Balance N branding.',
                'price': 130.00,
                'image_url': 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11],
                'stock': 18,
                'is_available': True
            },
            {
                'name': 'Air Jordan 4 Retro "Black Cat"',
                'brand': 'Jordan',
                'description': 'Triple-black nubuck leather upper with sculpted eyelets, mesh netting underlays, and visible Air sole unit in the heel.',
                'price': 280.00,
                'image_url': 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=1000&q=80',
                'sizes': [8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
                'stock': 8,
                'is_available': True
            },
            {
                'name': "Nike Air Force 1 '07 \"Triple White\"",
                'brand': 'Nike',
                'description': 'The timeless streetwear king. Crisply stitched overlays, clean white finish, and durable Air cushioning for all-day comfort.',
                'price': 115.00,
                'image_url': 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
                'stock': 25,
                'is_available': True
            },
            {
                'name': 'Puma RS-X3 Puzzle "Black Orange"',
                'brand': 'Puma',
                'description': 'Futuristic bulky runner aesthetic featuring extreme multi-layered material mixes, vivid orange accents, and Running System technology.',
                'price': 110.00,
                'image_url': 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7, 8, 8.5, 9, 10, 10.5],
                'stock': 14,
                'is_available': True
            },
            {
                'name': 'Converse Chuck 70 High "Black"',
                'brand': 'Converse',
                'description': 'Premium canvas upper, vintage stitching details, heavier grade rubber foxing, and cushioned OrthoLite footbed.',
                'price': 90.00,
                'image_url': 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=1000&q=80',
                'sizes': [6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 11],
                'stock': 30,
                'is_available': True
            },
            {
                'name': 'Vans Old Skool Core Classics',
                'brand': 'Vans',
                'description': 'Iconic side-stripe skate shoe with durable canvas and suede uppers, re-enforced toecaps, and signature waffle rubber outsoles.',
                'price': 75.00,
                'image_url': 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7, 8, 8.5, 9, 9.5, 10, 11],
                'stock': 22,
                'is_available': True
            },
            {
                'name': 'Reebok Club C 85 Vintage',
                'brand': 'Reebok',
                'description': 'Court-inspired leather low-top with iconic window box branding, soft garment leather upper, and lightweight EVA midsole.',
                'price': 95.00,
                'image_url': 'https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7.5, 8, 8.5, 9, 10, 10.5],
                'stock': 16,
                'is_available': True
            },
            {
                'name': 'Nike Air Max 1 "Travis Scott"',
                'brand': 'Nike',
                'description': 'Collaborative grail model featuring reverse Swoosh, earthy tone overlays, custom heel logos, and visible Max Air cushioning.',
                'price': 350.00,
                'image_url': 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=1000&q=80',
                'sizes': [8, 8.5, 9, 9.5, 10, 11],
                'stock': 6,
                'is_available': True
            },
            {
                'name': 'Adidas Forum Low "White Royal"',
                'brand': 'Adidas',
                'description': 'Original 84 retro court design featuring signature ankle strap, premium leather construction, and classic blue royal accents.',
                'price': 105.00,
                'image_url': 'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?auto=format&fit=crop&w=1000&q=80',
                'sizes': [7, 7.5, 8, 8.5, 9, 9.5, 10],
                'stock': 14,
                'is_available': True
            }
        ]

        created_count = 0
        for item in sneakers_data:
            sneaker, created = Sneaker.objects.get_or_create(
                name=item['name'],
                defaults=item
            )
            if created:
                created_count += 1

        self.stdout.write(self.style.SUCCESS(f'Successfully seeded {created_count} new sneakers into database.'))

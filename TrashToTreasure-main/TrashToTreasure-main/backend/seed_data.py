#!/usr/bin/env python
"""
Seed script to populate initial badges and donation causes.
Run with: python manage.py shell < seed_data.py
"""

from core.models import Badge, DonationCause

# Create badges
badges_data = [
    {'name': 'Beginner Helper', 'description': 'Earned your first 50 eco points!', 'tier': 'bronze', 'icon': '🥉', 'points_required': 50, 'color': '#CD7F32'},
    {'name': 'Active Contributor', 'description': 'Reached 200 eco points milestone', 'tier': 'bronze', 'icon': '🎖️', 'points_required': 200, 'color': '#CD7F32'},
    {'name': 'Community Champion', 'description': 'Achieved 500 eco points!', 'tier': 'silver', 'icon': '🥈', 'points_required': 500, 'color': '#C0C0C0'},
    {'name': 'Eco Warrior', 'description': 'Earned 1000 eco points!', 'tier': 'silver', 'icon': '⭐', 'points_required': 1000, 'color': '#C0C0C0'},
    {'name': 'Sustainability Hero', 'description': 'Reached 2500 eco points!', 'tier': 'gold', 'icon': '🥇', 'points_required': 2500, 'color': '#FFD700'},
    {'name': 'Planet Protector', 'description': 'Achieved 5000 eco points!', 'tier': 'gold', 'icon': '🌟', 'points_required': 5000, 'color': '#FFD700'},
    {'name': 'Green Legend', 'description': 'Incredible! 10000 eco points!', 'tier': 'platinum', 'icon': '💎', 'points_required': 10000, 'color': '#E5E4E2'},
    {'name': 'Earth Guardian', 'description': 'Amazing! 25000 eco points!', 'tier': 'diamond', 'icon': '👑', 'points_required': 25000, 'color': '#B9F2FF'},
]

print("Creating badges...")
for badge_data in badges_data:
    badge, created = Badge.objects.get_or_create(
        name=badge_data['name'],
        defaults=badge_data
    )
    if created:
        print(f"  ✅ Created badge: {badge.icon} {badge.name}")
    else:
        print(f"  ⏭️  Badge already exists: {badge.name}")

print(f"\n✅ Total badges in database: {Badge.objects.count()}")

# Create donation causes
causes_data = [
    {
        'name': 'Plant Trees Worldwide',
        'description': 'Support global reforestation efforts. Every 100 points plants one tree through our partner organizations.',
        'organization': 'Trees for the Future',
        'icon': '🌳',
        'conversion_rate': 100
    },
    {
        'name': 'Ocean Cleanup',
        'description': 'Help remove plastic from oceans and waterways. Your donation supports ocean cleanup technologies and beach cleanups.',
        'organization': 'The Ocean Cleanup',
        'icon': '🌊',
        'conversion_rate': 100
    },
    {
        'name': 'Wildlife Conservation',
        'description': 'Protect endangered species and their habitats. Support conservation efforts around the world.',
        'organization': 'World Wildlife Fund',
        'icon': '🐾',
        'conversion_rate': 100
    },
    {
        'name': 'Clean Energy Initiative',
        'description': 'Promote renewable energy adoption in developing communities. Help transition to sustainable power sources.',
        'organization': 'Solar Sister',
        'icon': '☀️',
        'conversion_rate': 100
    },
    {
        'name': 'Food Rescue Programs',
        'description': 'Reduce food waste and feed those in need. Support food banks and rescue programs in your community.',
        'organization': 'Feeding America',
        'icon': '🍎',
        'conversion_rate': 100
    },
]

print("\nCreating donation causes...")
for cause_data in causes_data:
    cause, created = DonationCause.objects.get_or_create(
        name=cause_data['name'],
        defaults=cause_data
    )
    if created:
        print(f"  ✅ Created cause: {cause.icon} {cause.name}")
    else:
        print(f"  ⏭️  Cause already exists: {cause.name}")

print(f"\n✅ Total donation causes in database: {DonationCause.objects.count()}")
print("\n🎉 Seeding complete!")

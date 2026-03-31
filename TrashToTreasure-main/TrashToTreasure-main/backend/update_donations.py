#!/usr/bin/env python
"""
Update donation causes to Indian NGOs and change to INR.
Run with: python manage.py shell < update_donations.py
"""

from core.models import DonationCause

# Delete old causes
DonationCause.objects.all().delete()

# Create Indian NGO causes
causes_data = [
    {
        'name': 'Plant Trees Across India',
        'description': 'Support tree plantation drives across India. Every 100 points plants one tree through SankalpTaru and other partner organizations.',
        'organization': 'SankalpTaru Foundation',
        'icon': '🌳',
        'conversion_rate': 10  # 10 points = ₹1
    },
    {
        'name': 'Clean Ganga Mission',
        'description': 'Help clean rivers and water bodies across India. Support the Namami Gange programme and local cleanup initiatives.',
        'organization': 'Namami Gange',
        'icon': '🌊',
        'conversion_rate': 10
    },
    {
        'name': 'Wildlife Conservation India',
        'description': 'Protect endangered Indian wildlife including tigers, elephants, and rhinos. Support habitat conservation efforts.',
        'organization': 'Wildlife Trust of India',
        'icon': '🐾',
        'conversion_rate': 10
    },
    {
        'name': 'Rural Solar Energy',
        'description': 'Bring solar power to rural Indian villages. Help communities transition to clean and renewable energy sources.',
        'organization': 'Selco Foundation',
        'icon': '☀️',
        'conversion_rate': 10
    },
    {
        'name': 'Feed India',
        'description': 'Reduce food waste and feed those in need. Support food banks and mid-day meal programs across India.',
        'organization': 'Akshaya Patra Foundation',
        'icon': '🍎',
        'conversion_rate': 10
    },
    {
        'name': 'Girl Child Education',
        'description': 'Support education for underprivileged girls in rural India. Help break the cycle of poverty through education.',
        'organization': 'Nanhi Kali',
        'icon': '📚',
        'conversion_rate': 10
    },
    {
        'name': 'Clean India Initiative',
        'description': 'Support Swachh Bharat Abhiyan initiatives. Help build toilets and promote sanitation in rural areas.',
        'organization': 'Swachh Bharat Mission',
        'icon': '🧹',
        'conversion_rate': 10
    },
]

print("Creating Indian NGO donation causes...")
for cause_data in causes_data:
    cause = DonationCause.objects.create(**cause_data)
    print(f"  ✅ Created cause: {cause.icon} {cause.name} (10 points = ₹1)")

print(f"\n✅ Total donation causes in database: {DonationCause.objects.count()}")
print("🇮🇳 Updated to Indian NGOs with INR currency!")

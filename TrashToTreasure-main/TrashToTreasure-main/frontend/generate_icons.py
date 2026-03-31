#!/usr/bin/env python3
"""
Generate app icons for TrashToTreasure
Creates icon.png, adaptive-icon.png, splash.png, and favicon.png
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    import os
except ImportError:
    print("Installing Pillow for image generation...")
    import subprocess
    subprocess.check_call(['pip3', 'install', 'Pillow'])
    from PIL import Image, ImageDraw, ImageFont
    import os

# Create assets directory if it doesn't exist
assets_dir = os.path.join(os.path.dirname(__file__), 'assets')
os.makedirs(assets_dir, exist_ok=True)

# Colors (matching the app theme)
PRIMARY_GREEN = (16, 185, 129)  # #10B981
BACKGROUND = (255, 255, 255)
DARK_GREEN = (5, 150, 105)

def create_icon(size, filename, adaptive=False):
    """Create app icon with recycling symbol"""
    # Create image with transparency
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Background circle
    if adaptive:
        # For adaptive icon, use full square with padding
        padding = int(size * 0.15)
        circle_bbox = [padding, padding, size - padding, size - padding]
    else:
        # Regular icon with rounded corners
        padding = int(size * 0.05)
        circle_bbox = [padding, padding, size - padding, size - padding]
    
    # Draw background circle
    draw.ellipse(circle_bbox, fill=PRIMARY_GREEN)
    
    # Draw recycling symbol (three arrows in a triangle)
    center_x, center_y = size // 2, size // 2
    radius = int(size * 0.25)
    
    # Arrow properties
    arrow_width = int(size * 0.08)
    
    # Draw three curved arrows forming recycling symbol
    # This is simplified - drawing three arc segments
    import math
    
    for i in range(3):
        angle = i * 120 + 30  # 120 degrees apart, rotated 30 degrees
        
        # Calculate arrow positions
        angle_rad = math.radians(angle)
        
        # Draw arrow shaft (simplified as a thick line)
        start_x = center_x + int(radius * 0.6 * math.cos(angle_rad))
        start_y = center_y + int(radius * 0.6 * math.sin(angle_rad))
        
        end_angle_rad = math.radians(angle + 100)
        end_x = center_x + int(radius * math.cos(end_angle_rad))
        end_y = center_y + int(radius * math.sin(end_angle_rad))
        
        # Draw thick line for arrow
        draw.line([start_x, start_y, end_x, end_y], fill=BACKGROUND, width=arrow_width)
        
        # Draw arrowhead
        arrow_angle_rad = math.radians(angle + 90)
        arrow_tip_x = center_x + int(radius * 1.1 * math.cos(arrow_angle_rad))
        arrow_tip_y = center_y + int(radius * 1.1 * math.sin(arrow_angle_rad))
        
        # Arrow head points
        arrow_side1_rad = math.radians(angle + 70)
        arrow_side2_rad = math.radians(angle + 110)
        
        side1_x = center_x + int(radius * 0.85 * math.cos(arrow_side1_rad))
        side1_y = center_y + int(radius * 0.85 * math.sin(arrow_side1_rad))
        
        side2_x = center_x + int(radius * 0.85 * math.cos(arrow_side2_rad))
        side2_y = center_y + int(radius * 0.85 * math.sin(arrow_side2_rad))
        
        # Draw arrow head as triangle
        draw.polygon([
            (arrow_tip_x, arrow_tip_y),
            (side1_x, side1_y),
            (side2_x, side2_y)
        ], fill=BACKGROUND)
    
    # Save icon
    filepath = os.path.join(assets_dir, filename)
    img.save(filepath, 'PNG')
    print(f"✓ Created {filename} ({size}x{size})")
    return img

def create_splash(width, height):
    """Create splash screen"""
    img = Image.new('RGB', (width, height), PRIMARY_GREEN)
    draw = ImageDraw.Draw(img)
    
    # Draw large recycling icon in center
    icon_size = min(width, height) // 3
    icon_x = (width - icon_size) // 2
    icon_y = (height - icon_size) // 2 - icon_size // 4
    
    # Create and paste icon
    icon = create_icon(icon_size, 'temp_icon.png')
    img.paste(icon, (icon_x, icon_y), icon)
    
    # Add app name
    try:
        # Try to use a nice font
        font_size = height // 20
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size)
    except:
        # Fallback to default font
        font = ImageFont.load_default()
    
    text = "TrashToTreasure"
    
    # Get text bounding box
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    text_x = (width - text_width) // 2
    text_y = icon_y + icon_size + height // 20
    
    # Draw text with shadow
    shadow_offset = 2
    draw.text((text_x + shadow_offset, text_y + shadow_offset), text, fill=(0, 0, 0, 100), font=font)
    draw.text((text_x, text_y), text, fill=BACKGROUND, font=font)
    
    # Add tagline
    tagline = "Turn Waste into Worth"
    try:
        small_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", font_size // 2)
    except:
        small_font = ImageFont.load_default()
    
    bbox = draw.textbbox((0, 0), tagline, font=small_font)
    tagline_width = bbox[2] - bbox[0]
    tagline_x = (width - tagline_width) // 2
    tagline_y = text_y + text_height + height // 40
    
    draw.text((tagline_x, tagline_y), tagline, fill=BACKGROUND, font=small_font)
    
    # Clean up temp icon
    temp_icon_path = os.path.join(assets_dir, 'temp_icon.png')
    if os.path.exists(temp_icon_path):
        os.remove(temp_icon_path)
    
    # Save splash
    filepath = os.path.join(assets_dir, 'splash.png')
    img.save(filepath, 'PNG')
    print(f"✓ Created splash.png ({width}x{height})")

def main():
    print("🎨 Generating TrashToTreasure app icons...\n")
    
    # Generate main icon (1024x1024)
    create_icon(1024, 'icon.png')
    
    # Generate adaptive icon (1024x1024)
    create_icon(1024, 'adaptive-icon.png', adaptive=True)
    
    # Generate favicon (48x48)
    favicon = create_icon(48, 'favicon.png')
    
    # Generate splash screen (1284x2778 for iPhone 14 Pro Max)
    create_splash(1284, 2778)
    
    print("\n✅ All icons generated successfully!")
    print(f"\nIcons saved to: {assets_dir}")
    print("\nYou can now run: npm start")

if __name__ == '__main__':
    main()

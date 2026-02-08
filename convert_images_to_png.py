import os
from PIL import Image

# Directory containing the images
image_dir = 'images'

# Supported input formats
input_exts = ['.jfif', '.jpg', '.jpeg', '.webp', '.png']

for filename in os.listdir(image_dir):
    name, ext = os.path.splitext(filename)
    ext = ext.lower()
    if ext in input_exts and ext != '.png':
        input_path = os.path.join(image_dir, filename)
        output_path = os.path.join(image_dir, f'{name}.png')
        try:
            with Image.open(input_path) as img:
                img.convert('RGBA').save(output_path, 'PNG')
            print(f'Converted {filename} to {name}.png')
        except Exception as e:
            print(f'Failed to convert {filename}: {e}')

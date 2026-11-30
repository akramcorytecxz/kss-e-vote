from PIL import Image
import sys

INPUT = 'KQPS badge.png'
OUTPUT = 'KQPS badge_transparent.png'

def remove_white_background(input_path=INPUT, output_path=OUTPUT, threshold=240):
    try:
        img = Image.open(input_path).convert('RGBA')
    except FileNotFoundError:
        print(f'Error: input file not found: {input_path}')
        return 2

    datas = img.getdata()
    newData = []
    for item in datas:
        r, g, b, a = item
        if r >= threshold and g >= threshold and b >= threshold:
            # make transparent
            newData.append((255, 255, 255, 0))
        else:
            newData.append(item)

    img.putdata(newData)
    img.save(output_path, 'PNG')
    print(f'Saved transparent image to: {output_path}')
    return 0

if __name__ == '__main__':
    sys.exit(remove_white_background())

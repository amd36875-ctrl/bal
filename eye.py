
import cv2
import pygame
import numpy as np
import sys
from pathlib import Path

# SETTINGS
VIDEO_PATH = Path(__file__).parent / "eye.mp4"
COLS = 140
FONT_SIZE = 10
COLOUR_MODE = True
ASCII_CHARS = " .:-=+*#%@"

pygame.init()
pygame.font.init()

font = pygame.font.SysFont("Menlo", FONT_SIZE, bold=True)
CELL_W = font.size("A")[0]
CELL_H = font.get_linesize()

cap = cv2.VideoCapture(str(VIDEO_PATH))

if not cap.isOpened():
    print("Cannot open eye.mp4")
    sys.exit()

fps = cap.get(cv2.CAP_PROP_FPS)
if fps <= 0:
    fps = 25

# Find first visible frame
ret, frame = cap.read()
if not ret:
    print("No video frames found")
    sys.exit()

# Crop black borders using first visible frame
gray_first = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
coords = cv2.findNonZero(
    cv2.threshold(gray_first, 20, 255, cv2.THRESH_BINARY)[1]
)

if coords is not None:
    x, y, w, h = cv2.boundingRect(coords)
    pad = 10

    x1 = max(0, x - pad)
    y1 = max(0, y - pad)
    x2 = min(frame.shape[1], x + w + pad)
    y2 = min(frame.shape[0], y + h + pad)
else:
    x1, y1 = 0, 0
    x2, y2 = frame.shape[1], frame.shape[0]

# Crop frame
frame = frame[y1:y2, x1:x2]
h, w = frame.shape[:2]

ROWS = max(1, int(COLS * h / w * CELL_W / CELL_H))

WIDTH = COLS * CELL_W
HEIGHT = ROWS * CELL_H

screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("ASCII EYES - COLOUR EDITION")

clock = pygame.time.Clock()
num_chars = len(ASCII_CHARS) - 1

running = True

# Character cache for faster rendering
cache = {}

while running:

    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

        if event.type == pygame.KEYDOWN:
            if event.key == pygame.K_ESCAPE:
                running = False

    # Loop video
    if not ret:
        cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        ret, frame = cap.read()
        continue

    # Apply same crop to every frame
    cropped = frame[y1:y2, x1:x2]

    rgb = cv2.cvtColor(cropped, cv2.COLOR_BGR2RGB)

    small = cv2.resize(
        rgb, (COLS, ROWS),
        interpolation=cv2.INTER_AREA
    )

    gray = cv2.cvtColor(small, cv2.COLOR_RGB2GRAY)

    screen.fill((0, 0, 0))

    for y in range(ROWS):
        for x in range(COLS):

            brightness = gray[y, x]
            index = int(brightness / 255 * num_chars)
            char = ASCII_CHARS[index]

            if char == " ":
                continue

            if COLOUR_MODE:
                r, g, b = small[y, x]
                color = (int(r), int(g), int(b))
            else:
                color = (220, 220, 220)

            key = (char, color)

            if key not in cache:
                cache[key] = font.render(char, True, color)

            screen.blit(
                cache[key],
                (x * CELL_W, y * CELL_H)
            )

    pygame.display.flip()
    clock.tick(fps)

    ret, frame = cap.read()

cap.release()
pygame.quit()

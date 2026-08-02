from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import StreamingResponse
from rembg import remove

import io
from PIL import Image, UnidentifiedImageError

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Imagiox AI Server Running 🚀"}


@app.post("/remove")
async def remove_background(file: UploadFile = File(...)):
    try:

        # Read uploaded image
        image_bytes = await file.read()

        # Empty file check
        if not image_bytes:
            return {"error": "No image uploaded."}

        # Maximum file size (10 MB)
        max_size = 10 * 1024 * 1024

        if len(image_bytes) > max_size:
            return {"error": "Image size must be less than 10 MB."}

        # Validate image
        try:
            original = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
        except UnidentifiedImageError:
            return {"error": "Invalid image file."}

        original_width, original_height = original.size

        # Remove background
        output_bytes = remove(image_bytes)

        result = Image.open(io.BytesIO(output_bytes)).convert("RGBA")

        # Preserve original canvas
        final_image = Image.new(
            "RGBA",
            (original_width, original_height),
            (0, 0, 0, 0)
        )

        if result.size == (original_width, original_height):
            final_image = result
        else:
            x = (original_width - result.width) // 2
            y = (original_height - result.height) // 2

            final_image.paste(result, (x, y), result)

        buffer = io.BytesIO()
        final_image.save(buffer, format="PNG")
        buffer.seek(0)

        return StreamingResponse(
            buffer,
            media_type="image/png"
        )

    except Exception as e:
        return {
            "error": "Server Error",
            "details": str(e)
        }
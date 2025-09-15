import asyncio

print("Starting")

async def function_one():
    print("Function One: Start")
    await asyncio.sleep(1)  # Simulate a delay
    print("Function One: End")

async def function_two():
    print("Function Two: Start")
    await asyncio.sleep(2)  # Simulate a longer delay
    while True:
        continue
    print("Function Two: End")

async def main():
    # Run both functions concurrently
    print("main...")
    await asyncio.gather(function_one(), function_two())

print("asyncio...")
# Run the main function in the asyncio event loop
asyncio.run(main())

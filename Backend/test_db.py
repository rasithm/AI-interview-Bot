import asyncio
import asyncpg

async def test():
    conn = await asyncpg.connect(
        dsn="postgresql://postgres:saibu%40AIInterview12@vlykjvtxbyohneisyuzm.supabase.co:5432/postgres?sslmode=require"
    )
    print("✅ Connected to Supabase DB!")
    await conn.close()

asyncio.run(test())

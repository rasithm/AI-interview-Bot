import psycopg2

conn = psycopg2.connect(
    "postgresql://postgres:saibu%40AIInterview12@vlykjvtxbyohneisyuzm.supabase.co:5432/postgres?sslmode=require"
)
print("✅ Connected with psycopg2")
conn.close()

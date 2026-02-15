from supabase import create_client

url = "https://vlykjvtxbyohneisyuzm.supabase.co"
key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZseWtqdnR4YnlvaG5laXN5dXptIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Njg3NTk2MCwiZXhwIjoyMDcyNDUxOTYwfQ.5CoqbtkPoq8cFJtyC2Bend6iylEdWy5xR-Jy-pUwUtY"

supabase = create_client(url, key)

# Example: fetch rows from "users" table
data = supabase.table("users").select("*").execute()
print(data)

import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
    // Pastikan menggunakan koneksi string Mr. Helmi
    const sql = neon('postgresql://neondb_owner:npg_Nx2lTktJOH0S@ep-autumn-paper-amo5j18e-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
    
    try {
        // --- METHOD GET: UNTUK AMBIL DATA (DASHBOARD & RIWAYAT FULL) ---
        if (req.method === 'GET') {
            const { email, action, limit, range } = req.query;
            
            if (action === 'AMBIL_RIWAYAT') {
                if (!email) return res.status(400).json({ error: 'Email wajib ada!' });

                let data;

                // Logika 1: Jika ada Range (Harian, Mingguan, dll)
                if (range && range !== 'semua') {
                    let interval = '1 month'; // Default
                    if (range === 'harian') interval = '1 day';
                    if (range === 'mingguan') interval = '7 days';
                    if (range === 'bulanan') interval = '1 month';
                    if (range === 'tahunan') interval = '1 year';

                    data = await sql`
                        SELECT * FROM transaksi 
                        WHERE user_email = ${email} 
                        AND created_at >= NOW() - CAST(${interval} AS INTERVAL)
                        ORDER BY created_at DESC
                    `;
                } 
                // Logika 2: Jika ada Limit (Untuk Dashboard)
                else if (limit) {
                    data = await sql`
                        SELECT * FROM transaksi 
                        WHERE user_email = ${email} 
                        ORDER BY created_at DESC 
                        LIMIT ${parseInt(limit)}
                    `;
                } 
                // Logika 3: Ambil Semua (Default Riwayat Full)
                else {
                    data = await sql`
                        SELECT * FROM transaksi 
                        WHERE user_email = ${email} 
                        ORDER BY created_at DESC
                    `;
                }

                return res.status(200).json(data);
            }
        } 
        
        // --- METHOD POST: UNTUK SIMPAN DATA BARU ---
        if (req.method === 'POST') {
            const { email, tipe, nominal, keterangan, action } = req.body;
            
            if (action === 'SIMPAN') {
                if (!email || !tipe || !nominal) {
                    return res.status(400).json({ error: 'Data tidak lengkap!' });
                }

                await sql`
                    INSERT INTO transaksi (user_email, tipe, nominal, keterangan)
                    VALUES (${email}, ${tipe}, ${nominal}, ${keterangan})
                `;
                return res.status(200).json({ success: true });
            }
        }
        
        return res.status(405).json({ error: 'Method not allowed' });

    } catch (error) {
        console.error('API Error:', error);
        return res.status(500).json({ error: 'Kesalahan Server: ' + error.message });
    }
}
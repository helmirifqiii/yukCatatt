import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
    // Memastikan hanya metode POST yang diizinkan
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Menggunakan Connection String Mr. Helmi langsung
    const sql = neon('postgresql://neondb_owner:npg_Nx2lTktJOH0S@ep-autumn-paper-amo5j18e-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');

    const { nama, email, faceDescriptor } = req.body;

    // Validasi data input
    if (!nama || !email || !faceDescriptor) {
        return res.status(400).json({ error: 'Data tidak lengkap, Mr.!' });
    }

    try {
        // Query untuk memasukkan data ke tabel users
        const result = await sql`
            INSERT INTO users (name, email, face_descriptor)
            VALUES (${nama}, ${email}, ${faceDescriptor})
            RETURNING id;
        `;
        
        // Kirim respon sukses
        return res.status(200).json({ 
            success: true, 
            message: 'Data berhasil disimpan ke Neon!',
            id: result[0].id 
        });
    } catch (error) {
        console.error('Error Database:', error);

        // Menangani error jika email sudah ada (Unique Constraint)
        if (error.code === '23505') { 
            return res.status(400).json({ error: 'Email ini sudah terdaftar, Mr. Gunakan email lain.' });
        }

        // Menangani error umum lainnya
        return res.status(500).json({ error: 'Gagal simpan ke Neon: ' + error.message });
    }
}
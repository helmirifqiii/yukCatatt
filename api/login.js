import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const sql = neon('postgresql://neondb_owner:npg_Nx2lTktJOH0S@ep-autumn-paper-amo5j18e-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require');
    const { faceDescriptor } = req.body;

    try {
        const users = await sql`SELECT name, email, face_descriptor FROM users`; // Tambahkan 'email' di query
        
        if (users.length === 0) return res.status(404).json({ error: 'User kosong!' });

        let matchFound = null;
        for (const user of users) {
            const savedDescriptor = JSON.parse(user.face_descriptor);
            const distance = Math.sqrt(
                faceDescriptor.reduce((sum, val, i) => sum + Math.pow(val - savedDescriptor[i], 2), 0)
            );

            if (distance < 0.55) { // Threshold sedikit dilonggarkan agar lebih akurat
                matchFound = user;
                break;
            }
        }

        if (matchFound) {
            return res.status(200).json({ 
                match: true, 
                userName: matchFound.name, 
                userEmail: matchFound.email // SANGAT PENTING: Kirim email ke frontend
            });
        } else {
            return res.status(200).json({ match: false });
        }
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
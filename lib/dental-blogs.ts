import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type DentalBlog = { id:number; title:string; slug:string; excerpt:string; content:string; image_url:string; image_alt:string; author:string; meta_title:string; meta_description:string; published:boolean; published_at:string|null; created_at:string };
type Row=RowDataPacket & Omit<DentalBlog,'published'|'published_at'> & { published:number; published_at:string|null };

function map(row:Row):DentalBlog{return {...row,published:Number(row.published)===1,published_at:row.published_at||null};}

export async function getPublishedBlogs(){const [rows]=await getPool().execute<Row[]>('SELECT * FROM dental_blogs WHERE published=1 ORDER BY COALESCE(published_at, created_at) DESC, id DESC');return rows.map(map)}
export async function getPublishedBlogBySlug(slug:string){const [rows]=await getPool().execute<Row[]>('SELECT * FROM dental_blogs WHERE published=1 AND slug=? LIMIT 1',[slug]);return rows[0]?map(rows[0]):null}
export async function getAdminBlogs(){const [rows]=await getPool().execute<Row[]>('SELECT * FROM dental_blogs ORDER BY created_at DESC, id DESC');return rows.map(map)}

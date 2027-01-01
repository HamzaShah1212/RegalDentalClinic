import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from '@/lib/db';

export type ClinicGalleryItem={id:number;title:string;category:string;image_url:string;image_alt:string;sort_order:number;published:boolean};
type Row=RowDataPacket & Omit<ClinicGalleryItem,'published'> & {published:number};
function map(row:Row):ClinicGalleryItem{return {...row,published:Number(row.published)===1}}
export async function getPublishedClinicGallery(){const [rows]=await getPool().execute<Row[]>('SELECT * FROM clinic_gallery WHERE published=1 ORDER BY sort_order ASC, id ASC');return rows.map(map)}
export async function getAdminClinicGallery(){const [rows]=await getPool().execute<Row[]>('SELECT * FROM clinic_gallery ORDER BY sort_order ASC, id ASC');return rows.map(map)}

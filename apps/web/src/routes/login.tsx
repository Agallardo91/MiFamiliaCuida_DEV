import type { Route } from './+types/login';
import { seo } from '@/lib/seo';
import { SOCIAL_IMAGE } from '@/constants/care';
import { AuthForm } from '@/components/auth-form';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Acceso familiar — Mi familia cuida',description:'Crea tu cuenta o inicia sesión para organizar en privado las responsabilidades y cuidados de tu familia.',image:SOCIAL_IMAGE});}
export default function Login(){return <AuthForm/>;}

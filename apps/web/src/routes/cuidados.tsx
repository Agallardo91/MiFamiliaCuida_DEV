import type { Route } from './+types/cuidados';
import { redirect } from 'react-router';
import { requireAuth } from '@/lib/require-auth';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { getUserSubscriptions, activeSubscription } from '@/api/ecommerce-subscriptions-api';
import { CareDashboard } from '@/components/home/care-dashboard';
import { seo } from '@/lib/seo';
import { SOCIAL_IMAGE } from '@/constants/care';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Mi agenda privada — Mi familia cuida',description:'El espacio privado de tu familia para coordinar cuidados, citas, medicamentos y novedades.',image:SOCIAL_IMAGE,noindex:true});}
export async function clientLoader(){requireAuth();const families=await pb.collection('care_families').getFullList({sort:'created'});if(families.some(f=>f.owner===pb.authStore.record?.id)){const {subscriptions}=await getUserSubscriptions();if(!activeSubscription(subscriptions))throw redirect('/plans');}return {families};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <div className="loading-screen">Preparando tu espacio familiar…</div>;}
export default function Cuidados({loaderData}:Route.ComponentProps){return <CareDashboard families={loaderData.families}/>;}

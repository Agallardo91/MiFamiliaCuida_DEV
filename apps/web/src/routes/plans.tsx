import type { Route } from './+types/plans';
import { getProducts } from '@/api/ecommerce-api';
import { getUserSubscriptions, clearSubscriptionPending } from '@/api/ecommerce-subscriptions-api';
import { pocketbaseClient as pb } from '@/lib/pocketbase-client';
import { PlanPanels } from '@/components/subscription-panels';
import { seo } from '@/lib/seo';
import { SOCIAL_IMAGE } from '@/constants/care';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Planes familiares y organizaciones — Mi familia cuida',description:'Suscripciones para compartir la coordinación de cuidados de personas mayores, entre familiares o equipos de organizaciones.',image:SOCIAL_IMAGE});}
export async function loader(){try{return {products:(await getProducts({type:'subscription'})).products};}catch{return {products:[]};}}
export async function clientLoader({serverLoader}:Route.ClientLoaderArgs){clearSubscriptionPending();const result=await serverLoader();const subscriptions=pb.authStore.isValid?(await getUserSubscriptions()).subscriptions:[];return {...result,subscriptions};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <div className="loading-screen">Cargando los planes para tu familia…</div>;}
export default function Plans({loaderData}:Route.ComponentProps){return <PlanPanels products={loaderData.products} subscriptions={loaderData.subscriptions}/>;}

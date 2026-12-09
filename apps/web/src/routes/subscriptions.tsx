import type { Route } from './+types/subscriptions';
import { requireAuth } from '@/lib/require-auth';
import { getUserSubscriptions, isSubscriptionPending, waitForActiveSubscription } from '@/api/ecommerce-subscriptions-api';
import { AccountPanel } from '@/components/subscription-panels';
import { seo } from '@/lib/seo';
import { SOCIAL_IMAGE } from '@/constants/care';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Mi suscripción — Mi familia cuida',description:'Revisa tu plan, su renovación y las opciones de gestión y cancelación de la suscripción.',image:SOCIAL_IMAGE,noindex:true});}
export async function clientLoader(){requireAuth();if(isSubscriptionPending()){const result=await waitForActiveSubscription();return {subscriptions:result.subscriptions,processing:!result.isActivated};}return {...await getUserSubscriptions(),processing:false};}
clientLoader.hydrate=true as const;
export function HydrateFallback(){return <div className="loading-screen">Consultando y activando tu suscripción…</div>;}
export default function Subscriptions({loaderData}:Route.ComponentProps){return <AccountPanel {...loaderData}/>;}

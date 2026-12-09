import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { SOCIAL_IMAGE } from '@/constants/care';
import { CareDashboard } from '@/components/home/care-dashboard';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Mi familia cuida — Unidos para cuidar',description:'Organiza en familia las citas, los medicamentos y los cuidados de una persona mayor. Una agenda compartida para estar cerca, incluso a distancia.',image:SOCIAL_IMAGE,jsonLd:[{'@context':'https://schema.org','@type':'WebSite',name:'Mi familia cuida'},{'@context':'https://schema.org','@type':'Organization',name:'Mi familia cuida',description:'Agenda familiar de cuidados compartida'}]});}
export default function HomePage(){return <CareDashboard demo/>;}

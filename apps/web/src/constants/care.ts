export const SOCIAL_IMAGE = 'https://images.hostinger.com/fef808e1-e0d7-4f9c-a72b-a317bd2c58f0/8fa8b03c-ac00-4a48-a4a6-983046846c79.png';
export const dayKey = () => new Date().toLocaleDateString('en-CA', {year:'numeric',month:'2-digit',day:'2-digit'});
export const dateLabel = (day: string) => day ? new Date(day+'T12:00:00Z').toLocaleDateString('es-CL',{day:'numeric',month:'short',timeZone:'UTC'}) : 'Sin fecha';

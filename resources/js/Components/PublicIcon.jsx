import React from 'react';
import {
    Code2,
    Globe,
    Smartphone,
    CloudUpload,
    Headset,
    TrendingUp,
    MessageSquare,
    Settings,
    Rocket,
    ShieldCheck,
    Layers,
    Database,
    Cpu,
    Briefcase,
    Sparkles,
} from 'lucide-react';

const ICON_MAP = {
    Code2,
    Globe,
    Smartphone,
    CloudUpload,
    Headset,
    TrendingUp,
    MessageSquare,
    Settings,
    Rocket,
    ShieldCheck,
    Layers,
    Database,
    Cpu,
    Briefcase,
    Sparkles,
};

export default function PublicIcon({ icon, iconUrl, className = 'h-6 w-6', color }) {
    if (iconUrl) {
        return <img src={iconUrl} alt="" className={`${className} object-contain`} />;
    }

    const IconComponent = ICON_MAP[icon] || Code2;
    return <IconComponent className={className} style={color ? { color } : undefined} />;
}

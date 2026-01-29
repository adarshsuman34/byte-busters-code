import React from 'react';

const GeminiIcon: React.FC = () => (
    <svg width="24" height="24" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="flame-grad" x1="128" y1="24" x2="128" y2="88" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FDB813" />
                <stop offset="1" stopColor="#F47721" />
            </linearGradient>
        </defs>
        <path d="M241.6 158.4C224 147.2 188.8 147.2 169.6 158.4L169.6 172.8C188.8 161.6 224 161.6 241.6 172.8V158.4Z" fill="#E0E0E0"/>
        <path d="M86.4 158.4C104 147.2 139.2 147.2 158.4 158.4L158.4 172.8C139.2 161.6 104 161.6 86.4 172.8V158.4Z" fill="#E0E0E0"/>
        <path d="M14.4 158.4C32 147.2 67.2 147.2 86.4 158.4L86.4 172.8C67.2 161.6 32 161.6 14.4 172.8V158.4Z" fill="#E0E0E0"/>
        <path d="M169.6 158.4C152 147.2 116.8 147.2 97.6 158.4L97.6 172.8C116.8 161.6 152 161.6 169.6 172.8V158.4Z" fill="#E0E0E0"/>
        <path d="M112 112H144V128H112V112Z" fill="#E0E0E0"/>
        <path d="M108.8 96C108.8 86.4 147.2 86.4 147.2 96H108.8Z" fill="#E0E0E0"/>
        <path d="M112 132H144V232C136 236 120 236 112 232V132Z" fill="#E0E0E0"/>
        <path d="M128 24C128 24 107.2 56 128 88C128 88 148.8 56 128 24Z" fill="url(#flame-grad)"/>
        <path d="M112 56C104 64 104 80 112 88H128C144 80 144 64 128 56C120 48 112 56 112 56Z" fill="url(#flame-grad)"/>
    </svg>
);
export default GeminiIcon;
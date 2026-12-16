import React from 'react'
export function Stack(){
 return <svg className="stack" viewBox="0 0 520 350" aria-hidden="true">
 <defs>
 <linearGradient id="edge"><stop stopColor="#c1d8ff"/><stop offset=".43" stopColor="#90b6ff"/><stop offset=".5" stopColor="#fff"/><stop offset=".64" stopColor="#7d9fff"/><stop offset="1" stopColor="#c9dfff"/></linearGradient>
 <linearGradient id="blue" x2=".9" y2=".4"><stop stopColor="#86caff"/><stop offset=".45" stopColor="#407cff"/><stop offset="1" stopColor="#1339ee"/></linearGradient>
 <linearGradient id="glass" x2=".9" y2=".8"><stop stopColor="#fff" stopOpacity=".94"/><stop offset=".52" stopColor="#deebff" stopOpacity=".52"/><stop offset="1" stopColor="#a4c5ff" stopOpacity=".87"/></linearGradient>
 <pattern id="lines" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .48 -1 .48 0 0)"><path d="M0 17V0H17" fill="none" stroke="#fff" opacity=".65"/></pattern>
 <path id="tile" d="M112 96Q93 86 112 76L242 13Q260 5 278 13L408 76Q427 86 408 96L278 159Q260 167 242 159Z"/>
 <filter id="soft" x="-50%" y="-50%" width="200%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
 </defs>
 <g fill="none" stroke="#b5cbff" strokeWidth=".9">
 {[...Array(19)].map((_,i)=><path key={i} d={'M-60 '+(i*33-260)+'l640 310M-60 '+(i*33+40)+'l640 -310'}/>)}
 </g>
 <g stroke="#5d88fc" strokeDasharray="3 5" fill="none"><path d="M103 70v201M417 70v201M260 5v324"/></g>
 {[153,89,25].map((y,i)=><g key={i} className={'layer l'+i} transform={'translate(0 '+y+')'}>
 <use href="#tile" y="22" filter="url(#soft)" fill="#1549dd" opacity=".32"/>
 {[10,8,6,4,2].map(k=><use key={k} href="#tile" y={k} fill={i===1?'#143ed4':'url(#edge)'} stroke={i===1?'#1144d8':'#88afff'} strokeWidth=".5"/>)}
 <use href="#tile" fill={i===1?'url(#blue)':'url(#glass)'} stroke="white" strokeWidth="2"/>
 <use href="#tile" fill="url(#lines)" opacity=".55"/>
 {i===2?<g fill="#fff"><path d="M217 67Q215 60 226 62L320 81Q335 85 321 90L227 110Q215 112 217 103Z" fill="#1a54f8"/><path d="M217 62Q215 55 226 57L320 76Q335 80 321 85L227 105Q215 107 217 98Z" fill="#3677ff"/></g>:<path d="m226 85 34 16 34-16-34-16Z" fill="none" stroke="#fff" strokeWidth="3"/>}
 </g>)}
 {[[106,100,28,52,'01   UI'],[415,166,453,135,'02   SDK'],[106,230,36,267,'03   STATE']].map(([x,y,a,b,t])=><g key={t}><path stroke="#547ef7" fill="none" d={'M'+x+' '+y+'H'+(x+a)/2+'L'+a+' '+b}/><circle cx={x} cy={y} r="4" fill="#2258fc" stroke="white"/><text x={a-13} y={b-8} fill="#365dbe" fontSize="11" fontFamily="monospace">{t}</text></g>)}
 </svg>
}
export function Route({step}){
 const points=[[48,129],[48,129],[168,76],[294,41],[294,41]]
 return <svg className="map" viewBox="0 0 340 163" aria-label="Illustrative delivery route" role="img">
 <defs><pattern id="roads" width="58" height="44" patternTransform="rotate(-19)" patternUnits="userSpaceOnUse"><rect width="58" height="44" fill="#fafbfd"/><rect x="2" y="2" width="54" height="40" rx="4" fill="#e9edf2"/><path d="M25 0V44M0 22H25" stroke="#fff" strokeWidth="2"/></pattern></defs>
 <rect width="340" height="163" fill="url(#roads)"/><path fill="#cce9da" d="M22 16l58-19 22 55-58 21zM254 121l74-25 24 69-74 16z"/>
 <path d="M185 -10Q126 35 184 64T212 180" fill="none" stroke="#bddaef" strokeWidth="24"/>
 <path d="m48 129 56-18-4-12 68-23 36 9 62-20-4-13 32-11" fill="none" stroke="white" strokeWidth="9"/><path d="m48 129 56-18-4-12 68-23 36 9 62-20-4-13 32-11" fill="none" stroke="#2460ff" strokeWidth="4" strokeLinejoin="round" strokeDasharray={step<2?'5 5':'none'}/>
 <circle cx="294" cy="41" r="7" fill="#101d38" stroke="white" strokeWidth="3"/><g transform={'translate('+points[step].join(' ')+')'}><circle r="18" fill="#2162ff" opacity=".2"/><circle r="9" fill="#2162ff" stroke="white" strokeWidth="3"/></g>
 <g fill="#4b6076" fontSize="10" fontWeight="700"><text x="58" y="148">Depot</text><text x="250" y="24">North Dock</text></g></svg>
}

import { StoreImage } from "@/components/shared/StoreImage";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Gem as Stone, Play, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Gem } from "@/api-client";

export function GemGallery({ gem }: { gem: Gem }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const media = (gem.images ?? []).filter(Boolean).map(src => ({ src, video: false }));
  if (gem.video) media.push({ src: gem.video, video: true });
  const item = media[index];
  if (!item) return <div className="grid aspect-square place-content-center gap-3 bg-muted text-center"><Stone className="mx-auto"/>Photo unavailable</div>;

  function select(i: number) {
    setIndex((i + media.length) % media.length);
    setZoom(false);
  }
  const error = () => setFailed(old => [...old, item.src]);
  const asset = failed.includes(item.src)
    ? <div className="grid size-full place-content-center">Media unavailable</div>
    : item.video
      ? <video className="size-full object-contain" key={item.src} src={item.src} controls playsInline preload="metadata" onError={error} />
      : open ? <img className="size-full object-contain" src={item.src} alt={gem.name + ", view " + (index+1)} onError={error}/>
      : <StoreImage sizes="(min-width: 768px) 50vw, 100vw" fetchPriority="high" className="size-full object-contain" src={item.src} alt={gem.name + ", view " + (index+1)} onError={error}/>;
  const arrows = media.length > 1 && <>
    <button aria-label="Previous view" className="grid size-10 place-items-center rounded-full bg-white/95 text-primary shadow-sm" onClick={()=>select(index-1)}><ChevronLeft size={19}/></button>
    <span className="text-sm tabular-nums" aria-live="polite">{index+1} / {media.length}</span>
    <button aria-label="Next view" className="grid size-10 place-items-center rounded-full bg-white/95 text-primary shadow-sm" onClick={()=>select(index+1)}><ChevronRight size={19}/></button>
  </>;
  return (
    <div className="min-w-0">
      <div className="relative aspect-square bg-[#f1eee8]">
        {item.video ? !open && asset : <button aria-label="Enlarge gemstone photo" className="size-full cursor-zoom-in" onClick={()=>setOpen(true)}>{asset}</button>}
        <button aria-label="Open fullscreen gallery" onClick={()=>setOpen(true)} className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white/95 text-primary shadow"><Expand size={18}/></button>
      </div>
      {media.length>1 && <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 gap-2 overflow-x-auto">
          {media.map((m,i)=><button key={i} aria-label={m.video ? "Show video" : "Show photo "+(i+1)} aria-pressed={i===index} onClick={()=>select(i)} className="grid size-14 shrink-0 place-items-center border border-transparent bg-muted p-0.5 aria-pressed:border-primary md:size-16">
            {m.video ? <Play size={20}/> : <StoreImage sizes="64px" loading="lazy" className="size-full object-cover" src={m.src} alt=""/>}
          </button>)}
        </div>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">{arrows}</div>
      </div>}
      <Dialog open={open} onOpenChange={value=>{setOpen(value); setZoom(false);}}>
        <DialogContent aria-describedby={undefined} onKeyDown={e=>{
          if (item.video && e.target instanceof HTMLVideoElement) return;
          if(e.key==="ArrowRight") select(index+1);
          if(e.key==="ArrowLeft") select(index-1);
        }} className="z-[80] grid h-dvh max-w-none grid-rows-[auto_minmax(0,1fr)_auto] gap-2 border-none bg-[#081712] p-4 text-white sm:rounded-none [&>button]:grid [&>button]:size-10 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-white/15">
          <DialogTitle className="truncate py-2 pr-12 font-serif text-xl">{gem.name}</DialogTitle>
          <div className="overflow-auto" key={index+String(zoom)} ref={el=>{if(el && zoom){el.scrollLeft=el.clientWidth/2;el.scrollTop=el.clientHeight/2;}}}>
            {item.video ? asset : <button aria-label={zoom?"Zoom out":"Zoom in"} onClick={()=>setZoom(!zoom)} className={zoom?"block size-[200%] cursor-zoom-out":"block size-full cursor-zoom-in"}>{asset}</button>}
          </div>
          <div className="flex items-center justify-center gap-4 pb-2">{arrows}
            {!item.video && <button onClick={()=>setZoom(!zoom)} className="flex h-10 items-center gap-2 px-3">{zoom?<ZoomOut size={19}/>:<ZoomIn size={19}/>}{zoom?"Reset":"2×"}</button>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

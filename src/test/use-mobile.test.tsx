import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useIsMobile } from '@/hooks/use-mobile';
afterEach(()=>vi.restoreAllMocks());
it('updates mobile state when the screen crosses the existing breakpoint',async()=>{
 let change: (()=>void)|undefined;
 const remove=vi.fn();
 vi.stubGlobal('matchMedia',vi.fn(()=>({addEventListener:(_event:string,fn:()=>void)=>{change=fn;},removeEventListener:remove})));
 const width=window.innerWidth;
 Object.defineProperty(window,'innerWidth',{configurable:true,value:390});
 const {result,unmount}=renderHook(()=>useIsMobile());
 await waitFor(()=>expect(result.current).toBe(true));
 Object.defineProperty(window,'innerWidth',{configurable:true,value:1578});
 act(()=>change?.());
 expect(result.current).toBe(false);
 unmount();expect(remove).toHaveBeenCalledTimes(1);
 Object.defineProperty(window,'innerWidth',{configurable:true,value:width});
 vi.unstubAllGlobals();
});

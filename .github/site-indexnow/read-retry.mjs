// Retry only public scan reads. Submission backoff and queue state stay in deliver().
export function retryPublicRead(fetcher, pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))) {
  return async (url,options={})=>{
    if(options.method&&options.method!=='GET')return fetcher(url,options);
    for(let attempt=0;attempt<2;attempt++){
      try{
        const response=await fetcher(url,{...options,signal:AbortSignal.timeout(8000)});
        if(attempt===0&&[408,500,502,503,504].includes(response.status)){
          await response.body?.cancel();await pause(300);continue;
        }
        return response;
      }catch(error){
        if(attempt)throw error;
        await pause(300);
      }
    }
  };
}

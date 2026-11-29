// Synthetic planning-only fixture; never use as actual business acceptance evidence.
export function reviewFixture(inventory){
 return {version:1,targetProtocol:'semantic-v1',interactionProtocol:'transition-v1',viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}],cases:inventory.map((s,i)=>({id:'baseline-'+i,sliceId:s.id,kind:'baseline',steps:[],checks:[{target:{scope:'slice'}}]}))};
}

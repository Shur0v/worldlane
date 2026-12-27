"use client";
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronDown, ChevronUp, Download, Info, Link2, RotateCcw, Search, X } from 'lucide-react';
import { AdminDocumentationLibrary } from './AdminDocumentationLibrary';
import { documentationWorkflows, workflowGroups, workflowSearchText, workflowStepCount, completeDocumentationMarkdown, libraryEntryCount, type DocumentationWorkflow, type WorkflowStep } from '@/src/data/documentationWorkflows';
import { downloadFile } from '@/src/utils/adminWorkspaceStorage';

const STORAGE_KEY='icona-workflow-checklists-v1';
const keyFor=(flow:DocumentationWorkflow,index:number)=>`${flow.id}:${index}`;
const validKeys=new Set(documentationWorkflows.flatMap(flow=>flow.steps.map((_,i)=>keyFor(flow,i))));
function StepDetails({step}:{step:WorkflowStep}){
  return <>
    <div><strong>What to do</strong><p>{step.action}</p></div>
    <div><strong>Check before continuing</strong><ul>{step.checks.map(check=><li key={check}>{check}</li>)}</ul></div>
    <div className="workflow-expected"><CheckCircle2 size={15} aria-hidden="true"/><p><strong>Expected result</strong>{step.result}</p></div>
    {step.warning&&<div className="workflow-warning"><Info size={15} aria-hidden="true"/><p>{step.warning}</p></div>}
  </>;
}
export function AdminDocumentation({onNavigate}:{onNavigate:(view:string)=>void}){
  const [mode,setMode]=useState<'workflows'|'library'>('workflows');
  const [selected,setSelected]=useState('publish');
  const [group,setGroup]=useState('Editorial');
  const [query,setQuery]=useState('');
  const [expanded,setExpanded]=useState<string[]>([]);
  const [completed,setCompleted]=useState<string[]>([]);
  const [ready,setReady]=useState(false);
  const [notice,setNotice]=useState('');
  const [dismissedTip,setDismissedTip]=useState<string|null>(null);
  const [tipLayout,setTipLayout]=useState({key:'',below:false,space:460});
  useEffect(()=>{
    function readLocation(){
      const params=new URLSearchParams(window.location.search);
      const flow=documentationWorkflows.find(flow=>flow.id===params.get('workflow'));
      setMode(params.get('view')==='library'||params.has('chapter')||window.location.hash.startsWith('#doc-')?'library':'workflows');
      if(flow){setSelected(flow.id);setGroup(flow.group);setQuery('');}
      const match=window.location.hash.match(/^#step-(.+)-(\d+)$/);
      if(flow&&match&&match[1]===flow.id){const index=Number(match[2])-1;if(flow.steps[index]){
        setExpanded(previous=>[...new Set([...previous,keyFor(flow,index)])]);
        requestAnimationFrame(()=>document.getElementById(`step-${flow.id}-${index+1}`)?.scrollIntoView({block:'center'}));
      }}
    }
    const frame=requestAnimationFrame(()=>{
      try{const saved:unknown=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');if(Array.isArray(saved))setCompleted(saved.filter((key):key is string=>typeof key==='string'&&validKeys.has(key)));}
      catch{setNotice('Browser progress is unavailable. You can still follow and download every workflow.');}
      readLocation();setReady(true);
    });
    window.addEventListener('popstate',readLocation);window.addEventListener('hashchange',readLocation);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('popstate',readLocation);window.removeEventListener('hashchange',readLocation);};
  },[]);
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered=documentationWorkflows.filter(flow=>(terms.length>0||group==='All workflows'||flow.group===group)&&terms.every(term=>workflowSearchText(flow).includes(term)));
  const chosen=filtered.find(flow=>flow.id===selected)||filtered[0];
  const count=chosen?chosen.steps.filter((_,i)=>completed.includes(keyFor(chosen,i))).length:0;
  const allExpanded=chosen?.steps.every((_,i)=>expanded.includes(keyFor(chosen,i)))||false;
  function writeLocation(flowId?:string,view?:string){
    const url=new URL(window.location.href);for(const key of ['workflow','view','chapter'])url.searchParams.delete(key);
    if(flowId)url.searchParams.set('workflow',flowId);if(view)url.searchParams.set('view',view);
    url.hash='';window.history.pushState(null,'',url.pathname+url.search);
  }
  function choose(flow:DocumentationWorkflow){setSelected(flow.id);writeLocation(flow.id);}
  function positionTip(element:HTMLElement,key:string){
    const rect=element.getBoundingClientRect();
    const below=rect.top<300&&innerHeight-rect.bottom>rect.top;
    setTipLayout({key,below,space:Math.max(100,Math.min(460,(below?innerHeight-rect.bottom:rect.top)-24))});
    setDismissedTip(null);
  }
  function saveProgress(next:string[]){setCompleted(next);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}catch{setNotice('Checklist updated for this visit. This browser could not save your progress.');}}
  function showLibrary(){setMode('library');writeLocation(undefined,'library');}
  function showWorkflows(){setMode('workflows');writeLocation(selected);}
  function download(){downloadFile('worldlane-complete-workflow-handbook.md',completeDocumentationMarkdown(),'text/markdown;charset=utf-8');setNotice('Downloaded the complete workflows and retained project library.');}
  async function copyStep(flow:DocumentationWorkflow,index:number){
    const url=new URL(window.location.href);url.search='';url.searchParams.set('workflow',flow.id);url.hash=`step-${flow.id}-${index+1}`;
    try{await navigator.clipboard.writeText(url.toString());setNotice(`Step ${index+1} link copied. Recipients need studio access.`);}catch{setNotice(`Copy this step link: ${url.toString()}`);}
  }
  return <section className="icona-workflows" aria-label="WORLDLANE documentation and workflows" data-documentation-ready={ready}>
    <div className="workflow-topbar"><div className="workflow-mode" aria-label="Documentation view">
      <button type="button" aria-pressed={mode==='workflows'} onClick={showWorkflows}><BookOpen size={16}/>Workflow guides</button>
      <button type="button" aria-pressed={mode==='library'} onClick={showLibrary}>Project library<span>{libraryEntryCount}</span></button>
    </div><button type="button" className="workflow-button" onClick={download}><Download size={15}/>Download full guide</button></div>
    {notice&&<div className="workflow-notice" role="status"><p>{notice}</p><button type="button" aria-label="Dismiss guide message" onClick={()=>setNotice('')}><X size={16}/></button></div>}
    {mode==='library'?<><div className="workflow-library-note"><Info size={18}/><p><strong>Magazine and studio reference.</strong> Browse the page map, editing screens and article guides.</p></div><AdminDocumentationLibrary onNavigate={onNavigate}/></>:<>
      <div className="workflow-search-row"><label className="workflow-search"><Search size={17} aria-hidden="true"/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search workflows, screens or any step" aria-label="Search workflows, screens or any step"/>{query&&<button type="button" aria-label="Clear workflow search" onClick={()=>setQuery('')}><X size={15}/></button>}</label><p>{documentationWorkflows.length} workflows<span aria-hidden="true">·</span>{workflowStepCount} detailed steps<span aria-hidden="true">·</span>25 Oct 2026</p></div>
      <div className="workflow-groups" aria-label="Workflow categories">{workflowGroups.map(name=><button type="button" key={name} aria-pressed={group===name&&!terms.length} onClick={()=>{setGroup(name);setQuery('');}}>{name}</button>)}</div>
      <nav className="workflow-topics" aria-label="Choose a workflow">{filtered.map(flow=><button type="button" key={flow.id} aria-current={chosen?.id===flow.id?'true':undefined} onClick={()=>choose(flow)}><BookOpen size={18} aria-hidden="true"/><span>{flow.title}</span></button>)}</nav>
      {terms.length>0&&<p className="workflow-search-count" role="status">{filtered.length} matching {filtered.length===1?'workflow':'workflows'}. Search includes every step and checklist.</p>}
      {!chosen?<div className="workflow-empty"><Search size={24}/><h2>No matching workflows</h2><p>Try “cover”, “publish”, “campaign” or a screen name.</p><button className="workflow-button" type="button" onClick={()=>{setQuery('');setGroup('All workflows');}}>Show all workflows</button></div>:<section className="workflow-panel" key={chosen.id} aria-labelledby="workflow-heading" data-workflow={chosen.id}>
        <header className="workflow-heading"><div><span className="workflow-eyebrow">{chosen.group} / {chosen.steps.length} steps</span><h2 id="workflow-heading">{chosen.title}</h2></div><button type="button" className="workflow-button" onClick={()=>onNavigate(chosen.screen)}>Open this screen<ArrowUpRight size={16}/></button></header>
        <p className="workflow-intro">{chosen.intro}</p><div className="workflow-meta"><code>{chosen.path}</code><p><Info size={14}/>Hover a card for guidance. Select Step details to keep it open.</p></div>
        <div className="workflow-progress-row"><span role="status">{count} of {chosen.steps.length} steps reviewed</span><div className="workflow-progress" role="progressbar" aria-label="Personal workflow reading progress" aria-valuemin={0} aria-valuemax={chosen.steps.length} aria-valuenow={count}><span style={{width:`${count/chosen.steps.length*100}%`}}/></div><button type="button" onClick={()=>setExpanded(previous=>allExpanded?previous.filter(key=>!key.startsWith(`${chosen.id}:`)):[...new Set([...previous,...chosen.steps.map((_,i)=>keyFor(chosen,i))])])}>{allExpanded?'Collapse all':'Expand all'}{allExpanded?<ChevronUp size={14}/>:<ChevronDown size={14}/>}</button></div>
        <div className="workflow-start" aria-hidden="true"><span>Start</span><ArrowDown size={20}/></div>
        <ol className="workflow-stages">{chosen.steps.map((step,index)=>{
          const key=keyFor(chosen,index),open=expanded.includes(key),done=completed.includes(key);
          return <li className="workflow-stage" key={key} id={`step-${chosen.id}-${index+1}`}><article className={`workflow-card ${open?'is-expanded':''} ${done?'is-reviewed':''}`} data-tip-dismissed={dismissedTip===key} onMouseEnter={event=>positionTip(event.currentTarget,key)} onFocusCapture={event=>positionTip(event.currentTarget,key)} onKeyDown={event=>{if(event.key==='Escape'){setDismissedTip(key);}}}>
            <span className="workflow-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><div className="workflow-card-content"><h3>{step.title}</h3><p className="workflow-summary">{step.summary}</p>
              <div className="workflow-card-actions"><button type="button" className="workflow-help" aria-expanded={open} aria-controls={`detail-${key}`} aria-describedby={!open?`tip-${key}`:undefined} onClick={()=>setExpanded(previous=>open?previous.filter(value=>value!==key):[...previous,key])}><Info size={14}/>{open?'Hide details':'Step details'}{open?<ChevronUp size={13}/>:<ChevronDown size={13}/>}</button><label className="workflow-check"><input type="checkbox" checked={done} aria-label={`Mark step ${index+1}: ${step.title} reviewed`} onChange={()=>saveProgress(done?completed.filter(value=>value!==key):[...completed,key])}/><span>{done?'Reviewed':'Mark reviewed'}</span></label><button className="workflow-copy" type="button" aria-label={`Copy link to step ${index+1}`} onClick={()=>copyStep(chosen,index)}><Link2 size={14}/></button></div>
              <div className="workflow-detail" id={`detail-${key}`} hidden={!open}><StepDetails step={step}/><p className="workflow-next">{index<chosen.steps.length-1?`Next: ${chosen.steps[index+1].title}`:'Final step: verify the expected result, then return to the workspace.'}</p></div>
            </div>{!open&&<div className={`workflow-tooltip ${tipLayout.key===key&&tipLayout.below?'is-below':''}`} style={{maxHeight:tipLayout.key===key?tipLayout.space:460}} id={`tip-${key}`} role="tooltip"><span className="workflow-tooltip-label">Step {index+1} of {chosen.steps.length} / {step.title}</span><StepDetails step={step}/><small>Select Step details to read at your own pace.</small></div>}
          </article>{index<chosen.steps.length-1&&<div className="workflow-connector" aria-hidden="true"><span/><ArrowDown size={20}/><small>{index===2?'Check your connections':'Continue'}</small></div>}</li>;
        })}</ol>
        <div className={`workflow-done ${count===chosen.steps.length?'is-complete':''}`}><CheckCircle2 size={26} aria-hidden="true"/><strong>{count===chosen.steps.length?'You’ve reviewed every step.':'You’re all set to put this into practice.'}</strong><p>Use the checks above in the workspace. Reading progress never saves, publishes or changes website content.</p><div><button className="workflow-button" type="button" onClick={()=>onNavigate(chosen.screen)}>Open {chosen.screen}<ArrowUpRight size={15}/></button><button className="workflow-reset" type="button" disabled={count===0} onClick={()=>saveProgress(completed.filter(key=>!key.startsWith(`${chosen.id}:`)))}><RotateCcw size={14}/>Reset this checklist</button></div></div>
        <footer className="workflow-sources"><span>Implementation references</span>{chosen.sources.map(source=><code key={source}>{source}</code>)}</footer>
      </section>}
      <footer className="workflow-endnote"><Check size={15}/><p>Checklist progress stays on this device. For the page map and studio reference, open <button type="button" onClick={showLibrary}>Project library</button>.</p></footer>
    </>}
  </section>;
}

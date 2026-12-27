import { documentationChapters, documentationMarkdown } from './adminDocumentation';

export type WorkflowGroup = 'Editorial' | 'Website' | 'Audience & business' | 'Operations';
export type WorkflowStep = { title: string; summary: string; action: string; checks: string[]; result: string; warning?: string };
export type DocumentationWorkflow = { id: string; title: string; intro: string; group: WorkflowGroup; screen: string; path: string; steps: WorkflowStep[]; sources: string[] };
const guideData = [
  [
    "write",
    "Write and preview an article",
    "Editorial",
    "Create Article",
    "create-article",
    "src/sections/ArticleStudio.tsx",
    "Enter a headline and byline, choose a category, then add text and a cover.",
    "Use the layout controls and Preview to check the story on the reading canvas.",
    "Choose Save Draft and reopen the record from Drafts."
  ],
  [
    "images",
    "Choose an image",
    "Editorial",
    "Media Library",
    "media",
    "src/components/AdminEditorFields.tsx",
    "Choose a JPG, PNG or WebP image from your device.",
    "Check the thumbnail, alternate text and size guidance.",
    "Save the record and check it in the media list."
  ],
  [
    "video",
    "Set up a video",
    "Editorial",
    "Video",
    "video",
    "src/sections/AdminVideoDialog.tsx",
    "Choose a video format and a primary placement.",
    "Select a local video or enter a direct HTTPS video link, then add a poster.",
    "Play the preview and save the video as a draft."
  ],
  [
    "placement",
    "Preview a website placement",
    "Website",
    "Create Article",
    "create-article",
    "src/components/WebsiteUploadPreview.tsx",
    "Open the website placement picker.",
    "Choose a category, then hover or focus a position and pick it.",
    "Add a thumbnail and use the website preview to check the placement."
  ],
  [
    "pages",
    "Preview page and navigation settings",
    "Website",
    "Pages & Navigation",
    "pages",
    "src/sections/AdminWorkspacePages.tsx",
    "Open the page or menu editor.",
    "Change a sample title, visibility or order.",
    "Save and check the updated studio list."
  ],
  [
    "ads",
    "Try the ad controls",
    "Website",
    "Ad Control",
    "ad-control",
    "src/sections/AdminWorkspacePages.tsx",
    "Open the Ad Control screen.",
    "Change the sample visibility or another placement setting.",
    "Save the configuration and check the updated controls."
  ],
  [
    "story",
    "Review a sample submission",
    "Audience & business",
    "Story",
    "story",
    "src/sections/AdminWorkspacePages.tsx",
    "Open a sample story from the inbox.",
    "Review the copy and add a note or change its status.",
    "Use the article action to continue in the editor."
  ],
  [
    "newsletter",
    "Compose a newsletter draft",
    "Audience & business",
    "Settings",
    "settings",
    "src/components/AdminActivityPreview.tsx",
    "Open the Newsletter drafts panel.",
    "Write a subject and message.",
    "Save the draft and expand it to read the saved text."
  ],
  [
    "overview",
    "Explore studio activity",
    "Operations",
    "Overview",
    "overview",
    "src/components/AdminActivityPreview.tsx",
    "Open the overview and review the sample figures.",
    "Make an edit in a studio screen.",
    "Open Activity to inspect changes made during this visit."
  ]
] as const;

export const documentationWorkflows: DocumentationWorkflow[] = guideData.map(
  ([id, title, group, screen, path, source, open, tryAction, verify]) => ({
    id, title, group, screen, path: `/admin/${path}`, intro: open, sources: [source],
    steps: [
      { title: 'Open the screen', summary: open, action: open, checks: [], result: 'The preview controls become available.' },
      { title: 'Try the controls', summary: tryAction, action: tryAction, checks: [], result: 'The preview reflects your inputs.' },
      { title: 'Review the result', summary: verify, action: verify, checks: [], result: 'You can continue exploring the studio.' },
    ],
  }),
);
export const workflowGroups: Array<WorkflowGroup | 'All workflows'> = ['Editorial', 'Website', 'Audience & business', 'Operations', 'All workflows'];
export const workflowStepCount = documentationWorkflows.reduce((sum, flow) => sum + flow.steps.length, 0);
export const workflowSearchText = (flow: DocumentationWorkflow) => [flow.title, flow.intro, flow.group, flow.screen, flow.path, ...flow.sources, ...flow.steps.flatMap(s => [s.title,s.summary,s.action,...s.checks,s.result,s.warning || ''])].join(' ').toLowerCase();
export function completeDocumentationMarkdown() {
  return ['# WORLDLANE / Detailed workflow handbook', 'Checklist progress stays on this device.',
    ...documentationWorkflows.flatMap(flow => [`## ${flow.title}`, `${flow.group} · ${flow.path}`, flow.intro, ...flow.steps.flatMap((s,i) => [`### ${i+1}. ${s.title}`,s.summary,`Action: ${s.action}`, ...s.checks.map(check=>`- Check: ${check}`), `Expected result: ${s.result}`, ...(s.warning ? [`Watch out: ${s.warning}`] : [])]), `Sources: ${flow.sources.join(', ')}`]),
    '---', '# Retained project library', 'Reference for the magazine pages and editorial studio.', documentationMarkdown(),
  ].join('\n\n');
}
export const libraryEntryCount = documentationChapters.reduce((sum, chapter)=>sum+chapter.entries.length,0);

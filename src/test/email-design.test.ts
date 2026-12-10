import { describe, expect, it } from 'vitest';
import { defaultEmailDesign, emailDesignSchema, fillEmailText, readEmailDesigns } from '@/lib/email-design';
describe('editable email designs',()=>{
  it('rejects script URLs in button and image blocks',()=>{
    const design=defaultEmailDesign('contact-received');
    design.blocks.push({id:'unsafe',type:'button',text:'Open',url:'javascript:alert(1)',align:'left'});
    expect(emailDesignSchema.safeParse(design).success).toBe(false);
  });
  it('retains valid saved templates and skips malformed templates',()=>{
    const valid=defaultEmailDesign('application-received');
    expect(readEmailDesigns({'application-received':valid,'chat-started':{blocks:[]}})).toEqual({'application-received':valid});
  });
  it('replaces supported personalization without evaluating HTML or code',()=>{
    expect(fillEmailText('Hello {{name}}, role {{position}}',{name:'Jordan',position:'Designer'})).toBe('Hello Jordan, role Designer');
    expect(fillEmailText('{{unknown}}',{unknown:'ignored'})).toBe('{{unknown}}');
  });
});

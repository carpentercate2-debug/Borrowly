import { useState, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const DARK_THEME = {
  bg:"#0B0E15", surface:"#131720", card:"#181D2A", cardHover:"#1E2437",
  cardBorder:"rgba(255,255,255,0.07)",
  accent:"#4F9EFF", accentGlow:"rgba(79,158,255,0.25)", accentSoft:"rgba(79,158,255,0.13)",
  success:"#34D399", successSoft:"rgba(52,211,153,0.13)",
  danger:"#F87171",  dangerSoft:"rgba(248,113,113,0.13)",
  warning:"#FBBF24", warningSoft:"rgba(251,191,36,0.13)",
  textPrimary:"#EEF2FF", textSecondary:"#8B95B0", textMuted:"#4E5870",
  navBg:"rgba(11,14,21,0.96)", shadow:"0 4px 24px rgba(0,0,0,0.35)",
};

const LIGHT_THEME = {
  bg:"#F0F4FF", surface:"#FFFFFF", card:"#FFFFFF", cardHover:"#EBF0FB",
  cardBorder:"rgba(0,0,0,0.08)",
  accent:"#2563EB", accentGlow:"rgba(37,99,235,0.20)", accentSoft:"rgba(37,99,235,0.10)",
  success:"#059669", successSoft:"rgba(5,150,105,0.10)",
  danger:"#DC2626",  dangerSoft:"rgba(220,38,38,0.10)",
  warning:"#D97706", warningSoft:"rgba(217,119,6,0.10)",
  textPrimary:"#0F172A", textSecondary:"#475569", textMuted:"#94A3B8",
  navBg:"rgba(240,244,255,0.96)", shadow:"0 4px 24px rgba(0,0,0,0.10)",
};

const C = { ...DARK_THEME };
const applyTheme = (mode) => Object.assign(C, mode === "light" ? LIGHT_THEME : DARK_THEME);

// ─── MEMBERS ──────────────────────────────────────────────────────────────────────────────
// ─── MEMBERS ──────────────────────────────────────────────────────────────────────────────
const MEMBERS = [
  { id:"m1", name:"You", avatar:"\ud83d\udc4b", color:"#4F9EFF", role:"Owner", accountType:"parent" },
];

let _liveMembers = MEMBERS.slice();
const getMember = id => _liveMembers.find(m => m.id === id) || null;
const updateLiveMembers = arr => { _liveMembers = arr.slice(); };

const PERMISSIONS = {
  parent:{ borrowItems:true, returnItems:true, addItems:true, editAnyItem:true, deleteItems:true, inviteMembers:true, removeMembers:true, changeHouseholdSettings:true, moderateChat:true },
  child: { borrowItems:true, returnItems:true, addItems:true, editAnyItem:false, deleteItems:false, inviteMembers:false, removeMembers:false, changeHouseholdSettings:false, moderateChat:false },
};
const canDo = (user, perm) => {
  if (!user) return false;
  return PERMISSIONS[user.accountType || "child"]?.[perm] ?? false;
};

// ─── SEED DATA ──────────────────────────────────────────────────────────────────────────────
const TODAY_ISO = new Date().toISOString().slice(0,10);
const today = () => new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"});

const SEED_ITEMS   = [];
const SEED_HISTORY = [];
const SEED_CHAT    = [];
const SEED_ROOMS   = [];

let _hid = 100;
const newHid = () => "h" + (_hid++);
let _msgId = 200;
const newMsgId = () => "msg" + (_msgId++);
const formatMsgTime = () => {
  const d = new Date();
  return d.toLocaleDateString("en-US",{month:"short",day:"numeric"}) + " - " + d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
};



// ─── NAV ──────────────────────────────────────────────────────────────────────
const NAV = [
  { key:"home",    label:"Home",    icon:"\u2302"  },
  { key:"rooms",   label:"Rooms",   icon:"\u229e"  },
  { key:"history", label:"History", icon:"\u27f3"  },
  { key:"chat",    label:"Chat",    icon:"\ud83d\udcac" },
  { key:"family",    label:"Family",  icon:"\ud83d\udc65" },
  { key:"connect",   label:"Connect", icon:"\ud83d\udd17" },
  { key:"customize", label:"Style",   icon:"\u2728"  },
  { key:"report",    label:"Report",  icon:"\ud83d\udea9" },
];

// ─── ATOMS ────────────────────────────────────────────────────────────────────
const Avatar = ({ member, size=36, ring=false }) => (
  <div style={{
    width:size, height:size, borderRadius:"50%", flexShrink:0,
    background:member.color + "20",
    border: ring ? ("2.5px solid " + member.color) : ("2px solid " + member.color + "44"),
    display:"flex", alignItems:"center", justifyContent:"center",
    fontSize:size*0.46, overflow:"hidden",
    boxShadow: ring ? ("0 0 10px " + member.color + "55") : "none",
  }}>
    {member.photo
      ? <img src={member.photo} alt={member.name} style={{ width:"100%", height:"100%", objectFit:"cover", borderRadius:"50%" }} />
      : <span style={{ lineHeight:1 }}>{member.avatar}</span>
    }
  </div>
);

const Toast = ({ toast }) => {
  if (!toast) return null;
  const colors = { borrow:C.accent, return:C.success, error:C.danger, info:C.textSecondary };
  const icons  = { borrow:"\ud83e\udd1d", return:"\u2705", error:"\u26a0\ufe0f", info:"\u2139\ufe0f" };
  const col = colors[toast.type] || C.accent;
  return (
    <div style={{ position:"fixed", top:16, left:"50%", transform:"translateX(-50%)", zIndex:999, animation:"toastIn 0.3s ease", minWidth:260, maxWidth:360 }}>
      <div style={{ background:C.surface, border:"1px solid " + col + "44", borderRadius:16, padding:"12px 16px", boxShadow:"0 8px 32px rgba(0,0,0,0.4)", display:"flex", alignItems:"center", gap:12 }}>
        <span style={{ fontSize:18 }}>{icons[toast.type] || "\u2139\ufe0f"}</span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:13, fontWeight:700, color:C.textPrimary }}>{toast.title}</div>
          {toast.sub && <div style={{ fontSize:11, color:C.textSecondary, marginTop:2 }}>{toast.sub}</div>}
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ emoji, title, body, compact=false }) => (
  <div style={{ textAlign:"center", padding:compact?"24px 20px":"48px 20px" }}>
    <div style={{ fontSize:compact?32:48, marginBottom:compact?8:12 }}>{emoji}</div>
    <h3 style={{ margin:"0 0 6px", fontSize:compact?15:18, fontWeight:700, color:C.textPrimary }}>{title}</h3>
    {body && <p style={{ margin:0, fontSize:13, color:C.textSecondary, lineHeight:1.5 }}>{body}</p>}
  </div>
);

const CatBadge = ({ category }) => {
  const colors = { Kitchen:"#FB923C", Electronics:"#60A5FA", Tools:"#A78BFA", Fitness:"#34D399", Gaming:"#F472B6", Art:"#FBBF24", Sports:"#4ADE80", Craft:"#E879A0", Science:"#38BDF8" };
  const c = colors[category] || C.textMuted;
  return <span style={{ fontSize:10, fontWeight:700, color:c, background:c+"18", borderRadius:20, padding:"2px 8px" }}>{category}</span>;
};

// ─── ITEM CARD ────────────────────────────────────────────────────────────────
const ItemCard = ({ item, onClick, onQuickAction, quickActionLabel, quickActionColor, quickActionBg, delay=0 }) => {
  const isBorrowed = item.status === "borrowed";
  const borrower = isBorrowed ? getMember(item.borrowedBy) : null;
  return (
    <div onClick={onClick} className="fade-up" style={{ background:C.card, border:"1px solid "+(item.overdue?C.danger+"44":C.cardBorder), borderRadius:20, overflow:"hidden", cursor:"pointer", boxShadow:C.shadow, animationDelay:delay+"ms" }}>
      <div style={{ display:"flex" }}>
        <div style={{ width:80, minHeight:80, flexShrink:0, background:isBorrowed?"rgba(251,191,36,0.08)":"rgba(79,158,255,0.06)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:32 }}>{item.emoji}</div>
        <div style={{ flex:1, padding:"12px 14px", minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:6, marginBottom:4 }}>
            <span style={{ fontSize:14, fontWeight:700, color:C.textPrimary, lineHeight:1.2 }}>{item.name}</span>
            <div style={{ width:8, height:8, borderRadius:"50%", flexShrink:0, marginTop:4, background:isBorrowed?(item.overdue?C.danger:C.warning):C.success }} />
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
            <CatBadge category={item.category} />
            {isBorrowed && borrower && <span style={{ fontSize:11, color:item.overdue?C.danger:C.textMuted }}>{borrower.avatar} {borrower.name}{item.dueDate?" - "+item.dueDate:""}</span>}
            {!isBorrowed && <span style={{ fontSize:11, color:C.success, fontWeight:500 }}>Available</span>}
          </div>
        </div>
      </div>
      {onQuickAction && (
        <div style={{ borderTop:"1px solid "+C.cardBorder, padding:"8px 14px", display:"flex", justifyContent:"flex-end" }}>
          <button onClick={e=>{e.stopPropagation();onQuickAction();}} style={{ background:quickActionBg, color:quickActionColor, border:"1px solid "+quickActionColor+"33", borderRadius:10, padding:"5px 14px", fontSize:12, fontWeight:700, cursor:"pointer" }}>{quickActionLabel}</button>
        </div>
      )}
    </div>
  );
};

// ─── BORROW SHEET ─────────────────────────────────────────────────────────────
const BorrowSheet = ({ item, owner, onClose, onConfirm }) => {
  const [borrowerId, setBorrowerId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const eligible = _liveMembers.filter(m => m.id !== owner.id);
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,zIndex:400,background:"rgba(0,0,0,0.8)",backdropFilter:"blur(8px)",display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:"100%",maxWidth:480,background:C.surface,borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.09)",borderBottom:"none",animation:"sheetUp 0.3s cubic-bezier(.32,1.1,.48,1)" }}>
        <div style={{ display:"flex",justifyContent:"center",paddingTop:12 }}><div style={{ width:36,height:4,borderRadius:2,background:C.textMuted }} /></div>
        <div style={{ padding:"14px 20px 0",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ margin:0,fontSize:12,fontWeight:600,color:C.textMuted,letterSpacing:"0.07em" }}>LEND OUT</p>
            <h3 style={{ margin:"2px 0 0",fontSize:19,fontWeight:800,color:C.textPrimary }}>{item.name}</h3>
          </div>
          <button onClick={onClose} style={{ width:32,height:32,borderRadius:"50%",background:C.card,border:"1px solid "+C.cardBorder,color:C.textSecondary,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u00d7"}</button>
        </div>
        <div style={{ padding:"20px 20px 48px" }}>
          <p style={{ margin:"0 0 8px",fontSize:12,fontWeight:700,color:C.textMuted,letterSpacing:"0.06em" }}>WHO IS BORROWING?</p>
          <div style={{ display:"flex",flexDirection:"column",gap:8,marginBottom:18 }}>
            {eligible.map(m=>(
              <button key={m.id} onClick={()=>setBorrowerId(m.id)} style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:borrowerId===m.id?m.color+"14":C.card,border:"1.5px solid "+(borrowerId===m.id?m.color:C.cardBorder),borderRadius:14,cursor:"pointer",transition:"all 0.15s" }}>
                <Avatar member={m} size={36} ring={borrowerId===m.id} />
                <div style={{ flex:1,textAlign:"left" }}>
                  <div style={{ fontSize:14,fontWeight:700,color:borrowerId===m.id?m.color:C.textPrimary }}>{m.name}</div>
                  <div style={{ fontSize:11,color:C.textMuted }}>{m.role}</div>
                </div>
                {borrowerId===m.id && <span style={{ color:m.color }}>{"\u2713"}</span>}
              </button>
            ))}
          </div>
          <p style={{ margin:"0 0 8px",fontSize:12,fontWeight:700,color:C.textMuted,letterSpacing:"0.06em" }}>DUE BACK (optional)</p>
          <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} style={{ width:"100%",background:C.card,border:"1.5px solid "+(dueDate?C.accent:C.cardBorder),borderRadius:12,padding:"11px 14px",color:C.textPrimary,fontSize:14,outline:"none",boxSizing:"border-box",marginBottom:18 }} />
          <button onClick={()=>{ if(!borrowerId) return; onConfirm({ borrowedBy:borrowerId, dueDate, borrowDate:today(), borrowDateISO:TODAY_ISO }); }} disabled={!borrowerId} style={{ width:"100%",padding:"14px",borderRadius:14,border:"none",background:borrowerId?C.accent:C.textMuted,color:"#fff",fontSize:15,fontWeight:700,cursor:borrowerId?"pointer":"not-allowed",boxShadow:borrowerId?"0 4px 20px "+C.accentGlow:"none" }}>
            Confirm Lend Out
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── RETURN SHEET ─────────────────────────────────────────────────────────────
const ReturnSheet = ({ item, owner, onClose, onConfirm }) => {
  const borrower = getMember(item.borrowedBy);
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,zIndex:400,background:"rgba(0,0,0,0.8)",backdropFilter:"blur(8px)",display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:"100%",maxWidth:480,background:C.surface,borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.09)",borderBottom:"none",animation:"sheetUp 0.3s cubic-bezier(.32,1.1,.48,1)" }}>
        <div style={{ display:"flex",justifyContent:"center",paddingTop:12 }}><div style={{ width:36,height:4,borderRadius:2,background:C.textMuted }} /></div>
        <div style={{ padding:"14px 20px 0",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div>
            <p style={{ margin:0,fontSize:12,fontWeight:600,color:C.textMuted,letterSpacing:"0.07em" }}>RETURN ITEM</p>
            <h3 style={{ margin:"2px 0 0",fontSize:19,fontWeight:800,color:C.textPrimary }}>{item.name}</h3>
          </div>
          <button onClick={onClose} style={{ width:32,height:32,borderRadius:"50%",background:C.card,border:"1px solid "+C.cardBorder,color:C.textSecondary,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u00d7"}</button>
        </div>
        <div style={{ padding:"20px 20px 48px" }}>
          <div style={{ display:"flex",alignItems:"center",gap:12,padding:"14px",background:C.successSoft,border:"1px solid "+C.success+"33",borderRadius:14,marginBottom:18 }}>
            {borrower && <Avatar member={borrower} size={44} ring />}
            <div>
              <div style={{ fontSize:13,fontWeight:700,color:C.success }}>Returning from {borrower?.name}</div>
              <div style={{ fontSize:11,color:C.textSecondary }}>Borrowed {item.borrowDate}{item.dueDate?" - Due "+item.dueDate:""}</div>
            </div>
          </div>
          <button onClick={()=>onConfirm({ returnDate:today(), returnDateISO:TODAY_ISO, condition:"great" })} style={{ width:"100%",padding:"14px",borderRadius:14,border:"none",background:C.success,color:"#fff",fontSize:15,fontWeight:700,cursor:"pointer",boxShadow:"0 4px 20px "+C.success+"44" }}>
            {"\u2713"} Confirm Return
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── PAGES ────────────────────────────────────────────────────────────────────
const HomePage = ({ activeBorrows, currentUser, members }) => {
  const overdue = activeBorrows.filter(i => i.overdue);
  return (
    <div style={{ paddingBottom:110 }}>
      <div style={{ padding:"52px 20px 24px", background:"linear-gradient(180deg,"+C.accent+"09 0%,transparent 100%)" }}>
        <p style={{ margin:"0 0 4px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>WELCOME BACK</p>
        <h1 style={{ margin:"0 0 6px",fontSize:26,fontWeight:800,color:C.textPrimary }}>{currentUser?.name || "Home"}</h1>
        <p style={{ margin:0,fontSize:13,color:C.textSecondary }}>{activeBorrows.length} item{activeBorrows.length!==1?"s":""} out{overdue.length>0?" - "+overdue.length+" overdue":""}</p>
      </div>
      <div style={{ padding:"0 20px" }}>
        <div style={{ display:"flex",gap:12,marginBottom:24,overflowX:"auto" }}>
          {(members||MEMBERS).map(m=>(
            <div key={m.id} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:6,flexShrink:0 }}>
              <Avatar member={m} size={48} ring={currentUser?.id===m.id} />
              <span style={{ fontSize:10,fontWeight:600,color:currentUser?.id===m.id?C.accent:C.textMuted,whiteSpace:"nowrap" }}>{m.name}</span>
            </div>
          ))}
        </div>
        {overdue.length > 0 && (
          <div style={{ background:C.dangerSoft,border:"1px solid "+C.danger+"33",borderRadius:16,padding:"14px 16px",marginBottom:20 }}>
            <div style={{ fontSize:13,fontWeight:700,color:C.danger,marginBottom:4 }}>{"\u26a0\ufe0f"} {overdue.length} overdue</div>
            {overdue.map(i=><div key={i.id} style={{ fontSize:12,color:C.textSecondary }}>{i.emoji} {i.name} - due {i.dueDate}</div>)}
          </div>
        )}
        {activeBorrows.length === 0 ? (
          <EmptyState emoji={"\u2728"} title="All clear!" body="Nothing is currently borrowed." />
        ) : (
          <div>
            <h2 style={{ margin:"0 0 12px",fontSize:16,fontWeight:700,color:C.textPrimary }}>Currently Out</h2>
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {activeBorrows.slice(0,8).map((item,i)=>{
                const borrower = getMember(item.borrowedBy);
                const owner    = getMember(item.owner);
                return (
                  <div key={item.id} className="fade-up" style={{ background:C.card,border:"1px solid "+(item.overdue?C.danger+"44":C.cardBorder),borderRadius:16,padding:"14px",display:"flex",alignItems:"center",gap:12,animationDelay:i*50+"ms" }}>
                    <div style={{ width:44,height:44,borderRadius:12,background:item.overdue?"rgba(248,113,113,0.1)":"rgba(251,191,36,0.08)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0 }}>{item.emoji}</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ fontSize:14,fontWeight:700,color:C.textPrimary,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{item.name}</div>
                      <div style={{ fontSize:12,color:C.textMuted }}>{borrower?.avatar} {borrower?.name} from {owner?.name}{item.dueDate?" - due "+item.dueDate:""}</div>
                    </div>
                    {item.overdue && <span style={{ fontSize:10,fontWeight:700,color:C.danger,background:C.dangerSoft,borderRadius:20,padding:"2px 8px",flexShrink:0 }}>OVERDUE</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── ROOM VIEW ────────────────────────────────────────────────────────────────
const ITEM_EMOJIS = ["\ud83d\udce6","\ud83d\udc55","\ud83d\udc56","\ud83d\udc5f","\ud83d\udc5c",
  "\ud83d\udcbb","\ud83d\udcf1","\ud83c\udfa7","\ud83d\udcfa","\ud83d\udcf7","\ud83c\udfae",
  "\ud83d\udcda","\ud83d\udd27","\ud83e\uddf9","\ud83d\ude97","\ud83d\udeb4","\ud83c\udfc0",
  "\u26bd","\ud83c\udfb8","\ud83c\udfa8","\ud83d\udd2d","\u2702\ufe0f","\ud83d\udc88",
  "\ud83d\udee0\ufe0f","\ud83c\udf33","\ud83c\uded2","\ud83d\udc84","\ud83e\udd45"];

const PRICE_PERIODS = [
  {id:"hour",label:"Hour",short:"/hr"},
  {id:"day", label:"Day", short:"/day"},
  {id:"week",label:"Week",short:"/wk"},
  {id:"month",label:"Month",short:"/mo"},
];

const AddItemSheet = ({roomId,roomName,onAdd,onClose}) => {
  const [name,  setName]  = useState("");
  const [emoji, setEmoji] = useState(ITEM_EMOJIS[0]);
  const [desc,  setDesc]  = useState("");
  const [price, setPrice] = useState("");
  const [period,setPeriod]= useState("day");
  const [priced,setPriced]= useState(false);
  const handleAdd = () => {
    if(!name.trim())return;
    onAdd({id:"i"+Date.now(),roomId,name:name.trim(),emoji,desc:desc.trim(),
      status:"available",
      priceAmount:priced&&price?parseFloat(price):null,
      pricePeriod:priced&&price?period:null,
      borrowedBy:null,dueDate:null,overdue:false,notes:""});
    onClose();
  };
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:700,
      background:"rgba(0,0,0,0.85)",backdropFilter:"blur(10px)",
      display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div onClick={e=>e.stopPropagation()} style={{
        width:"100%",maxWidth:480,background:C.surface,
        borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.1)",
        borderBottom:"none",animation:"sheetUp 0.32s cubic-bezier(.32,1.1,.48,1)",
        maxHeight:"90vh",display:"flex",flexDirection:"column"}}>
        <div style={{flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"center",paddingTop:12}}>
            <div style={{width:36,height:4,borderRadius:2,background:C.textMuted}}/>
          </div>
          <div style={{padding:"14px 20px",display:"flex",alignItems:"center",
            justifyContent:"space-between",borderBottom:"1px solid "+C.cardBorder}}>
            <h3 style={{margin:0,fontSize:18,fontWeight:800,color:C.textPrimary}}>Add to {roomName}</h3>
            <button onClick={onClose} style={{width:34,height:34,borderRadius:"50%",
              background:C.card,border:"1px solid "+C.cardBorder,
              color:C.textSecondary,fontSize:18,cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center"}}>{"\u00d7"}</button>
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 20px 48px"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
            <div style={{width:56,height:56,borderRadius:14,background:C.card,
              border:"1px solid "+C.cardBorder,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>{emoji}</div>
          </div>
          <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:16,maxHeight:100,overflowY:"auto"}}>
            {ITEM_EMOJIS.map(e=>(
              <button key={e} onClick={()=>setEmoji(e)}
                style={{width:36,height:36,borderRadius:10,fontSize:18,
                  background:emoji===e?C.accentSoft:C.card,
                  border:"1.5px solid "+(emoji===e?C.accent:C.cardBorder),
                  cursor:"pointer"}}>{e}</button>
            ))}
          </div>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>ITEM NAME</p>
          <input value={name} onChange={e=>setName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()} maxLength={40} autoFocus
            placeholder="e.g. Electric Drill\u2026"
            style={{width:"100%",background:C.card,
              border:"1.5px solid "+(name?C.accent:C.cardBorder),
              borderRadius:12,padding:"13px 14px",color:C.textPrimary,
              fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:14}}/>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>DESCRIPTION (optional)</p>
          <input value={desc} onChange={e=>setDesc(e.target.value)} maxLength={80}
            placeholder="Brand, size, condition\u2026"
            style={{width:"100%",background:C.card,border:"1.5px solid "+C.cardBorder,
              borderRadius:12,padding:"12px 14px",color:C.textPrimary,
              fontSize:14,outline:"none",boxSizing:"border-box",marginBottom:18}}/>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
            <div>
              <p style={{margin:0,fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>RENTAL PRICE</p>
              <p style={{margin:"2px 0 0",fontSize:12,color:C.textSecondary}}>Optional — charge borrowers</p>
            </div>
            <button onClick={()=>setPriced(v=>!v)}
              style={{width:48,height:28,borderRadius:14,border:"none",cursor:"pointer",
                background:priced?C.accent:"rgba(255,255,255,0.12)",
                position:"relative",transition:"all 0.2s",flexShrink:0}}>
              <div style={{position:"absolute",top:3,left:priced?22:3,width:22,height:22,
                borderRadius:"50%",background:"#fff",transition:"left 0.2s",
                boxShadow:"0 1px 4px rgba(0,0,0,0.3)"}}/>
            </button>
          </div>
          {priced&&(
            <div style={{background:C.card,border:"1px solid "+C.cardBorder,
              borderRadius:16,padding:"16px",marginBottom:18}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                <span style={{fontSize:18,color:C.textSecondary,fontWeight:700,flexShrink:0}}>$</span>
                <input type="number" inputMode="decimal" min="0" step="0.01"
                  value={price} onChange={e=>setPrice(e.target.value)} placeholder="0.00"
                  style={{flex:1,background:C.surface,
                    border:"1.5px solid "+(price?C.accent:C.cardBorder),
                    borderRadius:12,padding:"12px 14px",color:C.textPrimary,
                    fontSize:20,fontWeight:700,outline:"none"}}/>
              </div>
              <p style={{margin:"0 0 10px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.06em"}}>PER</p>
              <div style={{display:"flex",gap:8}}>
                {PRICE_PERIODS.map(pp=>(
                  <button key={pp.id} onClick={()=>setPeriod(pp.id)}
                    style={{flex:1,padding:"9px 0",borderRadius:12,cursor:"pointer",
                      background:period===pp.id?C.accent:C.surface,
                      border:"1.5px solid "+(period===pp.id?C.accent:C.cardBorder),
                      color:period===pp.id?"#fff":C.textSecondary,
                      fontSize:12,fontWeight:period===pp.id?700:400,
                      transition:"all 0.15s"}}>{pp.label}</button>
                ))}
              </div>
              {price&&(
                <p style={{margin:"12px 0 0",fontSize:13,color:C.accent,fontWeight:600,textAlign:"center"}}>
                  {"$"+parseFloat(price||0).toFixed(2)+" per "+(PRICE_PERIODS.find(p=>p.id===period)?.label||"day").toLowerCase()}
                </p>
              )}
            </div>
          )}
          <button onClick={handleAdd} disabled={!name.trim()}
            style={{width:"100%",padding:"14px",borderRadius:14,border:"none",
              background:name.trim()?C.accent:C.textMuted,color:"#fff",
              fontSize:14,fontWeight:700,cursor:name.trim()?"pointer":"not-allowed",
              boxShadow:name.trim()?"0 0 20px "+C.accentGlow:"none"}}>Add Item</button>
        </div>
      </div>
    </div>
  );
};

const ROOM_EMOJIS = ["\ud83c\udfe0","\ud83d\udecc","\ud83c\udf73","\ud83d\udec0","\ud83d\udcbc",
  "\ud83d\ude97","\ud83d\udcfa","\ud83c\udfae","\ud83c\udfa8","\ud83d\udd27","\ud83c\udf33",
  "\ud83d\udcda","\ud83d\udc57","\ud83d\uded2","\ud83c\udfcb\ufe0f","\ud83c\udfd7\ufe0f"];
const ROOM_COLORS = ["#4F9EFF","#A78BFA","#34D399","#F472B6","#FBBF24","#FB923C","#38BDF8","#F87171"];

const AddRoomSheet = ({onAdd,onClose}) => {
  const [name, setName]   = useState("");
  const [emoji,setEmoji]  = useState(ROOM_EMOJIS[0]);
  const [color,setColor]  = useState(ROOM_COLORS[0]);
  const handleAdd = () => {
    if(!name.trim())return;
    onAdd({id:"r"+Date.now(),name:name.trim(),emoji,color});
    onClose();
  };
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:700,
      background:"rgba(0,0,0,0.85)",backdropFilter:"blur(10px)",
      display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div onClick={e=>e.stopPropagation()} style={{
        width:"100%",maxWidth:480,background:C.surface,
        borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.1)",
        borderBottom:"none",animation:"sheetUp 0.32s cubic-bezier(.32,1.1,.48,1)"}}>
        <div style={{display:"flex",justifyContent:"center",paddingTop:12}}>
          <div style={{width:36,height:4,borderRadius:2,background:C.textMuted}}/>
        </div>
        <div style={{padding:"14px 20px 14px",display:"flex",alignItems:"center",
          justifyContent:"space-between",borderBottom:"1px solid "+C.cardBorder}}>
          <h3 style={{margin:0,fontSize:18,fontWeight:800,color:C.textPrimary}}>New Room</h3>
          <button onClick={onClose} style={{width:34,height:34,borderRadius:"50%",
            background:C.card,border:"1px solid "+C.cardBorder,
            color:C.textSecondary,fontSize:18,cursor:"pointer",
            display:"flex",alignItems:"center",justifyContent:"center"}}>{"\u00d7"}</button>
        </div>
        <div style={{padding:"18px 20px 48px",overflowY:"auto"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
            <div style={{width:72,height:72,borderRadius:20,
              background:color+"22",border:"3px solid "+color,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:34,boxShadow:"0 0 18px "+color+"44"}}>{emoji}</div>
          </div>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>ROOM NAME</p>
          <input value={name} onChange={e=>setName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()} maxLength={30} autoFocus
            placeholder="e.g. Living Room\u2026"
            style={{width:"100%",background:C.card,
              border:"1.5px solid "+(name?C.accent:C.cardBorder),
              borderRadius:12,padding:"13px 14px",color:C.textPrimary,
              fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:18}}/>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>ICON</p>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
            {ROOM_EMOJIS.map(e=>(
              <button key={e} onClick={()=>setEmoji(e)}
                style={{width:44,height:44,borderRadius:12,fontSize:22,
                  background:emoji===e?color+"22":C.card,
                  border:"2px solid "+(emoji===e?color:C.cardBorder),
                  cursor:"pointer"}}>{e}</button>
            ))}
          </div>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>COLOR</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:22}}>
            {ROOM_COLORS.map(col=>(
              <button key={col} onClick={()=>setColor(col)}
                style={{width:36,height:36,borderRadius:"50%",background:col,
                  border:"3px solid "+(color===col?"#fff":"transparent"),
                  cursor:"pointer"}}/>
            ))}
          </div>
          <button onClick={handleAdd} disabled={!name.trim()}
            style={{width:"100%",padding:"14px",borderRadius:14,border:"none",
              background:name.trim()?C.accent:C.textMuted,color:"#fff",
              fontSize:14,fontWeight:700,cursor:name.trim()?"pointer":"not-allowed",
              boxShadow:name.trim()?"0 0 20px "+C.accentGlow:"none"}}>Create Room</button>
        </div>
      </div>
    </div>
  );
};

const RoomView = ({room,items,onBack,onItemUpdate,onAddItem,showToast,currentUser}) => {
  const [sel,setSel]=useState(null);
  const [mode,setMode]=useState(null);
  const [filter,setFilter]=useState("all");
  const [showAdd,setShowAdd]=useState(false);
  const avail=items.filter(i=>i.status==="available").length;
  const bor=items.filter(i=>i.status==="borrowed").length;
  const filt=filter==="all"?items:filter==="available"?items.filter(i=>i.status==="available"):items.filter(i=>i.status==="borrowed");
  const doRet=p=>{const it=sel;setSel(null);setMode(null);onItemUpdate(it.id,{status:"available",borrowedBy:null,dueDate:null,overdue:false,notes:"",...p});showToast({type:"return",title:it.name+" returned",duration:3000});};
  const doBor=p=>{const it=sel;setSel(null);setMode(null);onItemUpdate(it.id,{status:"borrowed",...p});showToast({type:"borrow",title:"Lent to "+getMember(p.borrowedBy)?.name,sub:it.name+(p.dueDate?" - Due "+p.dueDate:""),duration:3000});};
  return(
    <div style={{paddingBottom:110}}>
      <div style={{padding:"52px 20px 24px",
        background:"linear-gradient(160deg,"+room.color+"22 0%,"+room.color+"06 55%,transparent 100%)"}}>
        <button onClick={onBack}
          style={{display:"flex",alignItems:"center",gap:6,marginBottom:20,
            background:"none",border:"none",cursor:"pointer",padding:0,
            color:C.textSecondary,fontSize:14,fontWeight:500}}>
          <span style={{fontSize:18,lineHeight:1}}>{"\u2039"}</span> All rooms
        </button>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <div style={{width:64,height:64,borderRadius:20,
            background:room.color+"22",border:"3px solid "+room.color,
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:30,boxShadow:"0 0 16px "+room.color+"44",flexShrink:0}}>{room.emoji}</div>
          <div style={{flex:1}}>
            <h1 style={{margin:"0 0 6px",fontSize:24,fontWeight:800,color:C.textPrimary}}>{room.name}</h1>
            <div style={{display:"flex",gap:12}}>
              <span style={{fontSize:12,color:C.success,fontWeight:600}}>{"\u25cf"} {avail} available</span>
              <span style={{fontSize:12,color:bor>0?C.warning:C.textMuted,fontWeight:600}}>{"\u25cf"} {bor} out</span>
            </div>
          </div>
          <button onClick={()=>setShowAdd(true)}
            style={{padding:"9px 16px",borderRadius:12,background:C.accent,
              border:"none",color:"#fff",fontSize:13,fontWeight:700,
              cursor:"pointer",flexShrink:0,boxShadow:"0 0 16px "+C.accentGlow}}>+ Add</button>
        </div>
      </div>
      <div style={{padding:"16px 20px",display:"flex",gap:8}}>
        {[{key:"all",label:"All ("+items.length+")"},
          {key:"available",label:"Available ("+avail+")"},
          {key:"borrowed",label:"Out ("+bor+")"}].map(f=>(
          <button key={f.key} onClick={()=>setFilter(f.key)}
            style={{padding:"7px 15px",borderRadius:20,fontSize:12,fontWeight:600,
              cursor:"pointer",background:filter===f.key?room.color:C.card,
              color:filter===f.key?"#fff":C.textSecondary,
              border:"1px solid "+(filter===f.key?room.color:C.cardBorder)}}>{f.label}</button>
        ))}
      </div>
      <div style={{padding:"0 20px"}}>
        {filt.length===0?(
          <div style={{textAlign:"center",padding:"48px 20px"}}>
            <div style={{fontSize:48,marginBottom:12}}>{room.emoji}</div>
            <p style={{margin:"0 0 6px",fontSize:17,fontWeight:700,color:C.textPrimary}}>No items yet</p>
            <p style={{margin:"0 0 20px",fontSize:13,color:C.textSecondary}}>Tap + Add to put something in {room.name}.</p>
            <button onClick={()=>setShowAdd(true)}
              style={{padding:"12px 24px",borderRadius:14,background:C.accent,
                border:"none",color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer"}}>+ Add Item</button>
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {filt.map((item,i)=>{
              const isBor=item.status==="borrowed";
              const brwr=item.borrowedBy?getMember(item.borrowedBy):null;
              const pl=item.pricePeriod?(PRICE_PERIODS.find(p=>p.id===item.pricePeriod)?.short||""):null;
              return(
                <div key={item.id} className="fade-up"
                  style={{background:C.card,
                    border:"1px solid "+(item.overdue?C.danger+"44":C.cardBorder),
                    borderRadius:20,overflow:"hidden",animationDelay:i*50+"ms"}}>
                  <div style={{padding:"14px 16px",display:"flex",alignItems:"center",gap:14}}>
                    <div style={{width:48,height:48,borderRadius:14,
                      background:room.color+"18",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:24,flexShrink:0}}>{item.emoji}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:15,fontWeight:700,color:C.textPrimary,
                        marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",
                        textOverflow:"ellipsis"}}>{item.name}</div>
                      {item.desc&&<div style={{fontSize:12,color:C.textSecondary,marginBottom:2}}>{item.desc}</div>}
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        {item.priceAmount!=null&&(
                          <span style={{fontSize:12,fontWeight:700,color:C.accent}}>
                            {"$"+item.priceAmount.toFixed(2)+pl}
                          </span>
                        )}
                        {isBor&&brwr&&(
                          <span style={{fontSize:11,color:item.overdue?C.danger:C.textMuted}}>
                            {item.overdue?"\u26a0\ufe0f Overdue ":"Out with "}{brwr.name}
                          </span>
                        )}
                        {!isBor&&<span style={{fontSize:11,color:C.success,fontWeight:600}}>Available</span>}
                      </div>
                    </div>
                    {!isBor&&canDo(currentUser,"borrowItems")&&(
                      <button onClick={()=>{setSel(item);setMode("borrow");}}
                        style={{padding:"7px 14px",borderRadius:20,border:"none",
                          background:C.accentSoft,color:C.accent,
                          fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0}}>Lend</button>
                    )}
                    {isBor&&canDo(currentUser,"returnItems")&&(
                      <button onClick={()=>{setSel(item);setMode("return");}}
                        style={{padding:"7px 14px",borderRadius:20,border:"none",
                          background:C.successSoft,color:C.success,
                          fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0}}>Return</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {sel&&mode==="borrow"&&<BorrowSheet item={sel} owner={{name:room.name,color:room.color}}
        onClose={()=>{setMode(null);setSel(null);}} onConfirm={doBor}/>}
      {sel&&mode==="return"&&<ReturnSheet item={sel} owner={{name:room.name,color:room.color}}
        onClose={()=>{setMode(null);setSel(null);}} onConfirm={doRet}/>}
      {showAdd&&<AddItemSheet roomId={room.id} roomName={room.name}
        onAdd={item=>{onAddItem(item);setShowAdd(false);
          showToast({type:"return",title:item.name+" added",duration:2000});}}
        onClose={()=>setShowAdd(false)}/>}
    </div>
  );
};

const RoomsList = ({rooms,itemsState,onOpenRoom,onAddRoom}) => {
  const [showAdd,setShowAdd]=useState(false);
  const totalOut=rooms.reduce((n,r)=>n+(itemsState[r.id]||[]).filter(i=>i.status==="borrowed").length,0);
  return(
    <div style={{paddingBottom:110}}>
      <div style={{padding:"52px 20px 22px",
        background:"linear-gradient(180deg,"+C.accent+"09 0%,transparent 100%)"}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
          <div>
            <p style={{margin:"0 0 3px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em"}}>BROWSE</p>
            <h1 style={{margin:0,fontSize:26,fontWeight:800,color:C.textPrimary}}>Rooms</h1>
            <p style={{margin:"5px 0 0",fontSize:13,color:C.textSecondary}}>
              {rooms.length} room{rooms.length!==1?"s":""}{totalOut>0?" \u00b7 "+totalOut+" out":""}
            </p>
          </div>
          <button onClick={()=>setShowAdd(true)}
            style={{padding:"9px 16px",borderRadius:12,background:C.accent,
              border:"none",color:"#fff",fontSize:13,fontWeight:700,
              cursor:"pointer",boxShadow:"0 0 18px "+C.accentGlow}}>+ Room</button>
        </div>
      </div>
      <div style={{padding:"0 20px"}}>
        {rooms.length===0?(
          <div style={{textAlign:"center",padding:"60px 20px"}}>
            <div style={{fontSize:56,marginBottom:16}}>{"\ud83c\udfe0"}</div>
            <p style={{margin:"0 0 8px",fontSize:20,fontWeight:800,color:C.textPrimary}}>No rooms yet</p>
            <p style={{margin:"0 0 24px",fontSize:14,color:C.textSecondary,lineHeight:1.5}}>
              Create a room to start organizing your items.
            </p>
            <button onClick={()=>setShowAdd(true)}
              style={{padding:"14px 28px",borderRadius:16,background:C.accent,
                border:"none",color:"#fff",fontSize:15,fontWeight:700,
                cursor:"pointer",boxShadow:"0 0 24px "+C.accentGlow}}>Create your first room</button>
          </div>
        ):rooms.map((room,i)=>{
          const its=itemsState[room.id]||[];
          const out=its.filter(i=>i.status==="borrowed").length;
          const hasOD=its.some(i=>i.overdue);
          return(
            <button key={room.id} onClick={()=>onOpenRoom(room.id)} className="fade-up"
              style={{width:"100%",background:C.card,
                border:"1px solid "+(hasOD?C.danger+"44":C.cardBorder),
                borderRadius:22,overflow:"hidden",cursor:"pointer",
                textAlign:"left",marginBottom:14,animationDelay:i*80+"ms",display:"block"}}>
              <div style={{padding:"18px",display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:52,height:52,borderRadius:16,
                  background:room.color+"22",border:"2.5px solid "+room.color,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:26,boxShadow:"0 0 12px "+room.color+"33",flexShrink:0}}>{room.emoji}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:16,fontWeight:700,color:C.textPrimary,marginBottom:2}}>{room.name}</div>
                  <div style={{fontSize:12,color:C.textSecondary}}>
                    {its.length} item{its.length!==1?"s":""}
                    {out>0?" \u00b7 "+out+" out":""}
                    {hasOD?" \u00b7 \u26a0\ufe0f overdue":""}
                  </div>
                </div>
                <span style={{color:C.textMuted,fontSize:16}}>{"\u203a"}</span>
              </div>
            </button>
          );
        })}
      </div>
      {showAdd&&<AddRoomSheet onAdd={r=>{onAddRoom(r);setShowAdd(false);}} onClose={()=>setShowAdd(false)}/>}
    </div>
  );
};

// ─── HISTORY PAGE ─────────────────────────────────────────────────────────────
const HistoryPage = ({ history }) => {
  const [personFilter, setPersonFilter] = useState(null);
  const filtered = history.filter(h => !personFilter || h.borrowedBy===personFilter || h.owner===personFilter).slice().reverse();
  return (
    <div style={{ paddingBottom:110 }}>
      <div style={{ padding:"52px 20px 22px", background:"linear-gradient(180deg,"+C.accent+"09 0%,transparent 100%)" }}>
        <p style={{ margin:"0 0 3px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>TIMELINE</p>
        <h1 style={{ margin:0,fontSize:26,fontWeight:800,color:C.textPrimary }}>History</h1>
        <p style={{ margin:"5px 0 0",fontSize:13,color:C.textSecondary }}>{history.length} event{history.length!==1?"s":""}</p>
      </div>
      <div style={{ padding:"0 20px 12px",display:"flex",gap:6,overflowX:"auto" }}>
        {_liveMembers.map(m=>(
          <button key={m.id} onClick={()=>setPersonFilter(personFilter===m.id?null:m.id)} style={{ display:"flex",alignItems:"center",gap:5,padding:"5px 10px",borderRadius:20,border:"1.5px solid "+(personFilter===m.id?m.color:C.cardBorder),background:personFilter===m.id?m.color+"14":"transparent",cursor:"pointer",flexShrink:0 }}>
            <span style={{ fontSize:14 }}>{m.avatar}</span>
            <span style={{ fontSize:11,fontWeight:600,color:personFilter===m.id?m.color:C.textMuted }}>{m.name}</span>
          </button>
        ))}
      </div>
      <div style={{ padding:"0 20px" }}>
        {filtered.length===0 ? <EmptyState emoji={"\u27f3"} title="No events yet" body="Borrow and return items to build your history." /> : (
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            {filtered.map((h,i)=>{
              const borrower = getMember(h.borrowedBy);
              const owner    = getMember(h.owner);
              const isReturn = !!h.returnDate;
              const color = isReturn?C.success:h.overdue?C.danger:C.accent;
              return (
                <div key={h.id} className="fade-up" style={{ background:C.card,border:"1px solid "+C.cardBorder,borderRadius:16,padding:"14px",display:"flex",gap:12,animationDelay:i*40+"ms" }}>
                  <div style={{ width:40,height:40,borderRadius:12,background:color+"12",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>{h.itemEmoji}</div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ fontSize:13,fontWeight:700,color:C.textPrimary,marginBottom:3 }}>{h.itemName}</div>
                    <div style={{ fontSize:12,color:C.textSecondary }}>{isReturn?borrower?.name+" returned to "+owner?.name:borrower?.name+" borrowed from "+owner?.name}</div>
                    <div style={{ fontSize:11,color:C.textMuted,marginTop:3 }}>{isReturn?h.returnDate:h.borrowDate}{h.dueDate&&!isReturn?" - Due "+h.dueDate:""}</div>
                  </div>
                  <span style={{ fontSize:10,fontWeight:700,color,background:color+"18",borderRadius:20,padding:"2px 8px",alignSelf:"flex-start",flexShrink:0 }}>{isReturn?"RETURNED":h.overdue?"OVERDUE":"OUT"}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── CHAT PAGE ────────────────────────────────────────────────────────────────
const SystemBubble = ({ msg }) => {
  const sub = msg.subtype;
  const cfg = sub==="borrow" ?{bg:"rgba(79,158,255,0.08)",  border:"rgba(79,158,255,0.18)",  icon:"\ud83e\udd1d", color:C.accent }
            : sub==="return" ?{bg:"rgba(52,211,153,0.08)",  border:"rgba(52,211,153,0.18)",  icon:"\u2705",       color:C.success}
            : sub==="overdue"?{bg:"rgba(248,113,113,0.08)", border:"rgba(248,113,113,0.18)", icon:"\u26a0\ufe0f", color:C.danger }
            :                 {bg:"rgba(85,94,116,0.08)",   border:"rgba(85,94,116,0.18)",   icon:"\u2139\ufe0f", color:C.textMuted};
  return (
    <div style={{ display:"flex",justifyContent:"center",margin:"6px 0" }}>
      <div style={{ maxWidth:320,background:cfg.bg,border:"1px solid "+cfg.border,borderRadius:14,padding:"10px 14px",display:"flex",alignItems:"flex-start",gap:10 }}>
        <span style={{ fontSize:15,flexShrink:0 }}>{cfg.icon}</span>
        <div>
          <p style={{ margin:0,fontSize:12,color:cfg.color,fontWeight:600,lineHeight:1.45 }}>{msg.text}</p>
          <p style={{ margin:"4px 0 0",fontSize:10,color:C.textMuted }}>{msg.timestamp}</p>
        </div>
      </div>
    </div>
  );
};

const TextBubble = ({ msg, sender, isOwn, isParent, onDelete }) => {
  const [showAct, setShowAct] = useState(false);
  if (msg.moderated) return (
    <div style={{ display:"flex",justifyContent:isOwn?"flex-end":"flex-start",margin:"2px 0" }}>
      <div style={{ maxWidth:"72%",background:"rgba(85,94,116,0.08)",border:"1px solid rgba(85,94,116,0.12)",borderRadius:12,padding:"8px 12px" }}>
        <p style={{ margin:0,fontSize:12,color:C.textMuted,fontStyle:"italic" }}>Message removed by a parent.</p>
      </div>
    </div>
  );
  return (
    <div style={{ display:"flex",justifyContent:isOwn?"flex-end":"flex-start",alignItems:"flex-end",gap:8,margin:"2px 0" }}>
      {!isOwn && sender && <div style={{ width:28,height:28,borderRadius:"50%",background:sender.color+"22",border:"1.5px solid "+sender.color+"55",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,flexShrink:0 }}>{sender.avatar}</div>}
      <div style={{ maxWidth:"72%",display:"flex",flexDirection:"column",alignItems:isOwn?"flex-end":"flex-start" }}>
        <div onClick={()=>isParent&&setShowAct(a=>!a)} style={{ background:isOwn?C.accent:C.card,border:isOwn?"none":"1px solid "+C.cardBorder,borderRadius:isOwn?"18px 18px 4px 18px":"18px 18px 18px 4px",padding:"10px 14px",cursor:isParent?"pointer":"default" }}>
          <p style={{ margin:0,fontSize:14,color:isOwn?"#fff":C.textPrimary,lineHeight:1.5 }}>{msg.text}</p>
        </div>
        <span style={{ fontSize:10,color:C.textMuted,marginTop:3 }}>{msg.timestamp}</span>
        {showAct && isParent && (
          <div style={{ display:"flex",gap:6,marginTop:4 }}>
            <button onClick={()=>{onDelete(msg.id);setShowAct(false);}} style={{ fontSize:11,fontWeight:600,color:C.danger,background:C.dangerSoft,border:"1px solid "+C.danger+"33",borderRadius:8,padding:"4px 10px",cursor:"pointer" }}>Remove</button>
            <button onClick={()=>setShowAct(false)} style={{ fontSize:11,fontWeight:600,color:C.textMuted,background:C.card,border:"1px solid "+C.cardBorder,borderRadius:8,padding:"4px 10px",cursor:"pointer" }}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
};

const ChatPage = ({ messages, onSend, onDelete, currentUser }) => {
  const [text, setText] = useState("");
  const listRef = useRef(null);
  const isParent = currentUser?.accountType === "parent";
  const scrollBottom = useCallback(()=>{ if(listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; },[]);
  const prevLen = useRef(messages.length);
  if (messages.length !== prevLen.current) { prevLen.current = messages.length; setTimeout(scrollBottom, 50); }
  const handleSend = () => {
    const t = text.trim(); if (!t || !currentUser) return;
    onSend({ id:newMsgId(), type:"text", senderId:currentUser.id, text:t, timestamp:formatMsgTime(), moderated:false, deletedBy:null });
    setText(""); setTimeout(scrollBottom, 60);
  };
  return (
    <div style={{ display:"flex",flexDirection:"column",height:"calc(100vh - 88px)",maxHeight:"calc(100vh - 88px)" }}>
      <div style={{ flexShrink:0,padding:"52px 20px 14px",
                    background:"linear-gradient(180deg,rgba(79,158,255,0.07) 0%,transparent 100%)",
                    borderBottom:"1px solid "+C.cardBorder }}>
        <h1 style={{ margin:0,fontSize:22,fontWeight:800,color:C.textPrimary }}>Family Chat</h1>
        {isParent && <p style={{ margin:"6px 0 0",fontSize:11,color:C.textMuted }}>Tap any message to moderate.</p>}
      </div>
      <div ref={listRef} style={{ flex:1,overflowY:"auto",padding:"16px",display:"flex",flexDirection:"column",gap:4 }}>
        {messages.map(msg => {
          const sender = msg.senderId ? getMember(msg.senderId) : null;
          const isOwn  = msg.senderId === currentUser?.id;
          if (msg.type==="system") return <SystemBubble key={msg.id} msg={msg} />;
          return <TextBubble key={msg.id} msg={msg} sender={sender} isOwn={isOwn} isParent={isParent} onDelete={onDelete} />;
        })}
        {messages.length===0 && <EmptyState emoji={"\ud83d\udc4b"} title="No messages yet" body="Say hello to your family!" />}
      </div>
      <div style={{ flexShrink:0,background:C.navBg,backdropFilter:"blur(20px)",
                    borderTop:"1px solid "+C.cardBorder,padding:"10px 14px 12px" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          {currentUser && <div style={{ width:32,height:32,borderRadius:"50%",flexShrink:0,background:currentUser.color+"22",border:"2px solid "+currentUser.color+"55",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15 }}>{currentUser.avatar}</div>}
          <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();handleSend();}}} placeholder={"Message your family\u2026"} style={{ flex:1,background:C.card,border:"1.5px solid "+(text?C.accent:C.cardBorder),borderRadius:20,padding:"9px 16px",color:C.textPrimary,fontSize:14,outline:"none" }} />
          <button onClick={handleSend} disabled={!text.trim()} style={{ width:38,height:38,borderRadius:"50%",flexShrink:0,background:text.trim()?C.accent:C.card,border:"1px solid "+(text.trim()?C.accent:C.cardBorder),color:text.trim()?"#fff":C.textMuted,fontSize:16,cursor:text.trim()?"pointer":"default",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u27a4"}</button>
        </div>
      </div>
    </div>
  );
};

// ─── FAMILY PAGE ──────────────────────────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = ["image/jpeg","image/png","image/webp","image/gif"];
const MAX_PHOTO_BYTES = 5*1024*1024;
const readPhotoFile = (file) => new Promise((resolve,reject)=>{
  if(!file)return reject("No file selected.");
  if(!ALLOWED_IMAGE_TYPES.includes(file.type))return reject("Please choose a JPEG, PNG, WebP, or GIF image.");
  if(file.size>MAX_PHOTO_BYTES)return reject("Image too large. Max 5 MB.");
  const r=new FileReader();
  r.onload=e=>resolve(e.target.result);
  r.onerror=()=>reject("Could not read image.");
  r.readAsDataURL(file);
});
const PhotoPickerButton=({photo,avatar,color,onPhoto,onError,onRemove})=>{
  const inputRef=useRef(null);
  const handleFile=async(e)=>{
    const file=e.target.files?.[0];if(!file)return;
    e.target.value="";
    try{onPhoto(await readPhotoFile(file));}
    catch(msg){onError(typeof msg==="string"?msg:"Could not load that image.");}
  };
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
      <div onClick={()=>inputRef.current?.click()}
        style={{position:"relative",width:80,height:80,borderRadius:"50%",
          background:color+"22",border:"3px solid "+color,
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:34,boxShadow:"0 0 20px "+color+"44",cursor:"pointer",overflow:"hidden"}}>
        {photo?<img src={photo} alt="member" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>{avatar}</span>}
        <div style={{position:"absolute",bottom:0,right:0,width:26,height:26,borderRadius:"50%",
          background:C.accent,border:"2px solid "+C.surface,
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:13}}>{"\ud83d\udcf7"}</div>
      </div>
      {photo&&<button onClick={onRemove} style={{background:"none",border:"none",color:C.textMuted,
        fontSize:12,cursor:"pointer",textDecoration:"underline",padding:0}}>Remove photo</button>}
      <p style={{margin:0,fontSize:11,color:C.textMuted,textAlign:"center",lineHeight:1.4,maxWidth:260}}>
        Photos visible to household members only. Family-friendly images please.
      </p>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFile} style={{display:"none"}}/>
    </div>
  );
};

const MEMBER_EMOJIS = ["\ud83d\udc69","\ud83d\udc68","\ud83e\uddd2","\ud83d\udc66","\ud83d\udc67","\ud83e\uddd1","\ud83d\udc71","\ud83e\uddd4","\ud83e\uddd3","\ud83e\uddd5","\ud83e\udd78","\ud83e\uddd9","\ud83e\udd84","\ud83e\udd81","\ud83d\udc3c","\ud83d\udc31"];
const MEMBER_COLORS = ["#E879A0","#60A5FA","#34D399","#FBBF24","#A78BFA","#FB923C","#38BDF8","#F87171","#4ADE80","#E879F9"];

const AddMemberSheet = ({ onAdd, onClose, showToast }) => {
  const [name,   setName]   = useState("");
  const [avatar, setAvatar] = useState(MEMBER_EMOJIS[2]);
  const [color,  setColor]  = useState(MEMBER_COLORS[4]);
  const [role,   setRole]   = useState("child");
  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd({ id:"m"+Date.now(), name:name.trim(), avatar, color, accountType:role, role:role==="parent"?"Parent":"Member" });
    showToast({ type:"return", title:name.trim()+" added", duration:2000 });
    onClose();
  };
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,zIndex:700,background:"rgba(0,0,0,0.85)",backdropFilter:"blur(10px)",display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:"100%",maxWidth:480,background:C.surface,borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.1)",borderBottom:"none",animation:"sheetUp 0.32s cubic-bezier(.32,1.1,.48,1)" }}>
        <div style={{ display:"flex",justifyContent:"center",paddingTop:12 }}><div style={{ width:36,height:4,borderRadius:2,background:C.textMuted }} /></div>
        <div style={{ padding:"14px 20px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid "+C.cardBorder }}>
          <h3 style={{ margin:0,fontSize:18,fontWeight:800,color:C.textPrimary }}>Add Member</h3>
          <button onClick={onClose} style={{ width:34,height:34,borderRadius:"50%",background:C.card,border:"1px solid "+C.cardBorder,color:C.textSecondary,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u00d7"}</button>
        </div>
        <div style={{ padding:"18px 20px 48px",overflowY:"auto" }}>
          <div style={{ display:"flex",justifyContent:"center",marginBottom:18 }}>
            <div style={{ width:64,height:64,borderRadius:"50%",background:color+"22",border:"3px solid "+color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,boxShadow:"0 0 16px "+color+"44" }}>{avatar}</div>
          </div>
          <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em" }}>NAME</p>
          <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleAdd()} maxLength={30} autoFocus placeholder="Enter name\u2026" style={{ width:"100%",background:C.card,border:"1.5px solid "+(name?C.accent:C.cardBorder),borderRadius:12,padding:"13px 14px",color:C.textPrimary,fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:18 }} />
          <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em" }}>AVATAR</p>
          <div style={{ display:"flex",gap:5,flexWrap:"wrap",marginBottom:16 }}>
            {MEMBER_EMOJIS.map(e=>(
              <button key={e} onClick={()=>setAvatar(e)} style={{ width:40,height:40,borderRadius:10,fontSize:21,background:avatar===e?color+"22":C.card,border:"2px solid "+(avatar===e?color:C.cardBorder),cursor:"pointer" }}>{e}</button>
            ))}
          </div>
          <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em" }}>COLOR</p>
          <div style={{ display:"flex",gap:8,flexWrap:"wrap",marginBottom:18 }}>
            {MEMBER_COLORS.map(col=>(
              <button key={col} onClick={()=>setColor(col)} style={{ width:36,height:36,borderRadius:"50%",background:col,border:"3px solid "+(color===col?"#fff":"transparent"),cursor:"pointer" }} />
            ))}
          </div>
          <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em" }}>ROLE</p>
          <div style={{ display:"flex",gap:8,marginBottom:22 }}>
            {[{id:"parent",label:"Parent",icon:"\ud83d\udc51"},{id:"child",label:"Child",icon:"\ud83c\udf1f"}].map(r=>(
              <button key={r.id} onClick={()=>setRole(r.id)} style={{ flex:1,padding:"10px",background:role===r.id?C.accentSoft:C.card,border:"1.5px solid "+(role===r.id?C.accent:C.cardBorder),borderRadius:12,cursor:"pointer" }}>
                <div style={{ fontSize:18,marginBottom:3 }}>{r.icon}</div>
                <div style={{ fontSize:12,fontWeight:700,color:role===r.id?C.accent:C.textPrimary }}>{r.label}</div>
              </button>
            ))}
          </div>
          <button onClick={handleAdd} disabled={!name.trim()} style={{ width:"100%",padding:"14px",borderRadius:14,border:"none",background:name.trim()?C.accent:C.textMuted,color:"#fff",fontSize:14,fontWeight:700,cursor:name.trim()?"pointer":"not-allowed",boxShadow:name.trim()?"0 0 20px "+C.accentGlow:"none" }}>
            Add {name.trim()||"Member"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── EDIT MEMBER SHEET ───────────────────────────────────────────────────────────────────────────
const EditMemberSheet = ({member,members,onSave,onDelete,onClose}) => {
  const [name,setName]=useState(member.name);
  const [avatar,setAvatar]=useState(member.avatar);
  const [color,setColor]=useState(member.color);
  const [role,setRole]=useState(member.accountType||"child");
  const [photo,setPhoto]=useState(member.photo||null);
  const [photoError,setPhotoError]=useState("");
  const [confirmDel,setConfirmDel]=useState(false);
  const hasChanges=name.trim()!==member.name||avatar!==member.avatar||color!==member.color||role!==member.accountType||photo!==(member.photo||null);
  const handleSave=()=>{
    if(!name.trim())return;
    onSave({name:name.trim(),avatar,color,photo:photo||null,accountType:role,role:role==="parent"?"Parent":"Member"});
  };
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:700,
      background:"rgba(0,0,0,0.85)",backdropFilter:"blur(10px)",
      display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <div onClick={e=>e.stopPropagation()} style={{
        width:"100%",maxWidth:480,background:C.surface,
        borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.1)",
        borderBottom:"none",animation:"sheetUp 0.32s cubic-bezier(.32,1.1,.48,1)",
        maxHeight:"92vh",display:"flex",flexDirection:"column"}}>
        <div style={{flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"center",paddingTop:12}}><div style={{width:36,height:4,borderRadius:2,background:C.textMuted}}/></div>
          <div style={{padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid "+C.cardBorder}}>
            <h3 style={{margin:0,fontSize:18,fontWeight:800,color:C.textPrimary}}>Edit Member</h3>
            <button onClick={onClose} style={{width:34,height:34,borderRadius:"50%",background:C.card,border:"1px solid "+C.cardBorder,color:C.textSecondary,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>{"\u00d7"}</button>
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"18px 20px 48px"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:12}}>
            <PhotoPickerButton photo={photo} avatar={avatar} color={color}
              onPhoto={u=>{setPhoto(u);setPhotoError("");}}
              onError={m=>setPhotoError(m)} onRemove={()=>setPhoto(null)}/>
          </div>
          {photoError&&<p style={{margin:"-4px 0 14px",fontSize:12,color:C.danger,background:C.dangerSoft,borderRadius:10,padding:"8px 12px",textAlign:"center"}}>{photoError}</p>}
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>NAME</p>
          <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSave()} maxLength={30}
            placeholder="Enter name\u2026"
            style={{width:"100%",background:C.card,border:"1.5px solid "+(name?C.accent:C.cardBorder),borderRadius:12,padding:"13px 14px",color:C.textPrimary,fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:18}}/>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>AVATAR</p>
          <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:18}}>
            {MEMBER_EMOJIS.map(e=>(<button key={e} onClick={()=>setAvatar(e)} style={{width:40,height:40,borderRadius:10,fontSize:21,background:avatar===e?color+"22":C.card,border:"2px solid "+(avatar===e?color:C.cardBorder),cursor:"pointer"}}>{e}</button>))}
          </div>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>COLOR</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
            {MEMBER_COLORS.map(col=>(<button key={col} onClick={()=>setColor(col)} style={{width:36,height:36,borderRadius:"50%",background:col,border:"3px solid "+(color===col?"#fff":"transparent"),cursor:"pointer"}}/>))}
          </div>
          <p style={{margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>ROLE</p>
          <div style={{display:"flex",gap:8,marginBottom:24}}>
            {[{id:"parent",label:"Parent",icon:"\ud83d\udc51"},{id:"child",label:"Child",icon:"\ud83c\udf1f"}].map(r=>(
              <button key={r.id} onClick={()=>setRole(r.id)}
                style={{flex:1,padding:"10px",background:role===r.id?C.accentSoft:C.card,border:"1.5px solid "+(role===r.id?C.accent:C.cardBorder),borderRadius:12,cursor:"pointer"}}>
                <div style={{fontSize:18,marginBottom:3}}>{r.icon}</div>
                <div style={{fontSize:12,fontWeight:700,color:role===r.id?C.accent:C.textPrimary}}>{r.label}</div>
              </button>
            ))}
          </div>
          <button onClick={handleSave} disabled={!name.trim()}
            style={{width:"100%",padding:"14px",borderRadius:14,border:hasChanges&&name.trim()?"none":"1px solid "+C.cardBorder,background:!name.trim()?C.textMuted:hasChanges?C.accent:C.card,color:hasChanges&&name.trim()?"#fff":C.textSecondary,fontSize:14,fontWeight:700,cursor:name.trim()?"pointer":"not-allowed",boxShadow:hasChanges&&name.trim()?"0 0 20px "+C.accentGlow:"none",marginBottom:12}}>
            {hasChanges?"Save Changes":"No Changes"}
          </button>
          {!confirmDel
            ?<button onClick={()=>setConfirmDel(true)} style={{width:"100%",padding:"12px",borderRadius:12,border:"none",background:C.dangerSoft,color:C.danger,fontSize:14,fontWeight:700,cursor:"pointer"}}>Remove {member.name}</button>
            :<div style={{display:"flex",gap:10}}>
               <button onClick={()=>setConfirmDel(false)} style={{flex:1,padding:"12px",borderRadius:12,border:"1px solid "+C.cardBorder,background:C.card,color:C.textSecondary,fontSize:14,fontWeight:600,cursor:"pointer"}}>Cancel</button>
               <button onClick={onDelete} style={{flex:1,padding:"12px",borderRadius:12,border:"none",background:C.danger,color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer"}}>Yes, Remove</button>
             </div>
          }
        </div>
      </div>
    </div>
  );
};

const FamilyPage = ({ members, currentUser, onEditMember, onDeleteMember, onAddMember, showToast }) => {
  const [editing,  setEditing]  = useState(null);
  const [showAdd,  setShowAdd]  = useState(false);
  const canManage = canDo(currentUser, "removeMembers");
  return (
    <div style={{ paddingBottom:110 }}>
      <div style={{ padding:"52px 20px 22px",background:"linear-gradient(180deg,"+C.accent+"09 0%,transparent 100%)" }}>
        <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between" }}>
          <div>
            <p style={{ margin:"0 0 3px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>HOUSEHOLD</p>
            <h1 style={{ margin:0,fontSize:26,fontWeight:800,color:C.textPrimary }}>Family</h1>
            <p style={{ margin:"5px 0 0",fontSize:13,color:C.textSecondary }}>{members.length} member{members.length!==1?"s":""}{canManage?" \u00b7 Tap to edit":""}</p>
          </div>
          {canManage && <button onClick={()=>setShowAdd(true)} style={{ display:"flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:12,background:C.accent,border:"none",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",boxShadow:"0 0 18px "+C.accentGlow }}>+ Add</button>}
        </div>
      </div>
      <div style={{ padding:"0 20px" }}>
        {members.map((m,i)=>{
          const isMe = currentUser?.id === m.id;
          return (
            <div key={m.id} className="fade-up" onClick={canManage?()=>setEditing(m):undefined}
              style={{ background:isMe?m.color+"10":C.card,border:"1.5px solid "+(isMe?m.color:C.cardBorder),borderRadius:18,padding:"16px",display:"flex",alignItems:"center",gap:14,marginBottom:10,cursor:canManage?"pointer":"default",animationDelay:i*60+"ms" }}>
              <div style={{ position:"relative",flexShrink:0 }}>
                <div style={{ width:52,height:52,borderRadius:"50%",overflow:"hidden",background:m.color+"22",border:"2.5px solid "+m.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,boxShadow:"0 0 12px "+m.color+"44" }}>
                  {m.photo?<img src={m.photo} alt={m.name} style={{ width:"100%",height:"100%",objectFit:"cover" }}/>:<span>{m.avatar}</span>}
                </div>
                <div style={{ position:"absolute",bottom:-2,right:-2,width:18,height:18,borderRadius:"50%",background:m.accountType==="parent"?"#F5A623":C.success,border:"2px solid "+C.surface,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9 }}>{m.accountType==="parent"?"\ud83d\udc51":"\ud83c\udf1f"}</div>
              </div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:2 }}>
                  <span style={{ fontSize:15,fontWeight:700,color:isMe?m.color:C.textPrimary }}>{m.name}</span>
                  {isMe && <span style={{ fontSize:10,fontWeight:700,color:m.color,background:m.color+"18",borderRadius:20,padding:"1px 7px" }}>You</span>}
                </div>
                <div style={{ fontSize:12,color:C.textMuted }}>{m.accountType==="parent"?"Parent":"Child"}</div>
              </div>
              {canManage && <span style={{ color:C.textMuted,fontSize:12 }}>{"\u203a"}</span>}
            </div>
          );
        })}
      </div>
      {editing&&(
        <EditMemberSheet member={editing} members={members}
          onSave={p=>{onEditMember(editing.id,p);showToast({type:"return",title:"Changes saved",duration:2000});setEditing(null);}}
          onDelete={()=>{onDeleteMember(editing.id,members.filter(m=>m.id!==editing.id)[0]?.id||null);showToast({type:"info",title:editing.name+" removed",duration:2500});setEditing(null);}}
          onClose={()=>setEditing(null)}/>
      )}
      {showAdd && <AddMemberSheet onAdd={m=>{ onAddMember(m); setShowAdd(false); }} onClose={()=>setShowAdd(false)} showToast={showToast} />}
    </div>
  );
};

// ─── ORB COMPONENTS ───────────────────────────────────────────────────────────
const ORB_COLORS = [
  { id:"blue",   label:"Blue",   color:"#4F9EFF", glow:"rgba(79,158,255,0.55)"  },
  { id:"purple", label:"Purple", color:"#A78BFA", glow:"rgba(167,139,250,0.55)" },
  { id:"green",  label:"Green",  color:"#34D399", glow:"rgba(52,211,153,0.55)"  },
  { id:"rose",   label:"Rose",   color:"#F472B6", glow:"rgba(244,114,182,0.55)" },
  { id:"amber",  label:"Amber",  color:"#FBBF24", glow:"rgba(251,191,36,0.55)"  },
];

// ─── BORROWLY ORB v2 — glassy premium floating orb ───────────────────────────
//
//  Design goals: layered glass gradients, inner glow, outer bloom,
//  floating particles, cute face, distinct per-state animations.
//
//  Layers (inside out):
//    1. Deep radial body: navy-black with a central blue tint
//    2. Mid glass layer: subtle lighter band across the middle
//    3. Colour rim bloom (radial, clipped)
//    4. Top-left gloss specular (wide, soft)
//    5. Face: wide pill eyes + smile (clipped)
//    6. Inner crisp rim ring  (1.4%)
//    7. Middle rim ring        (2.6%)
//    8. Outer atmospheric ring (5.5%)
//    9. Per-state extras: sonar rings, orbit dots, sparkles, waveform arcs
//
//  States and their unique signatures:
//    idle      – gentle float (CSS translateY), soft breathing scale (SMIL r anim),
//                rings fade in/out slowly, occasional eye blink
//    listening – sonar rings expand outward (2 staggered), orb scales up 4%,
//                rings brighten, tiny floating particles (4 dots orbit slowly)
//    thinking  – 3 sparkle dots orbit at different radii/speeds,
//                ring dims and shimmers, slight hue shift (amber tint fades in gently)
//    speaking  – orb breathes with speech rhythm (fast scale 0.46s),
//                waveform arc segments pulse around rim, rings flicker
//    success   – overshoot bounce (CSS), burst sparkle crosses (4), rings flare
//    error     – gentle wobble (CSS), amber rim tint, worry-mouth, calm not violent
//
// ─── BORROWLY ORB v2 — glassy premium floating orb ───────────────────────────
//
//  Design goals: layered glass gradients, inner glow, outer bloom,
//  floating particles, cute face, distinct per-state animations.
//
//  Layers (inside out):
//    1. Deep radial body: navy-black with a central blue tint
//    2. Mid glass layer: subtle lighter band across the middle
//    3. Colour rim bloom (radial, clipped)
//    4. Top-left gloss specular (wide, soft)
//    5. Face: wide pill eyes + smile (clipped)
//    6. Inner crisp rim ring  (1.4%)
//    7. Middle rim ring        (2.6%)
//    8. Outer atmospheric ring (5.5%)
//    9. Per-state extras: sonar rings, orbit dots, sparkles, waveform arcs
//
//  States and their unique signatures:
//    idle      – gentle float (CSS translateY), soft breathing scale (SMIL r anim),
//                rings fade in/out slowly, occasional eye blink
//    listening – sonar rings expand outward (2 staggered), orb scales up 4%,
//                rings brighten, tiny floating particles (4 dots orbit slowly)
//    thinking  – 3 sparkle dots orbit at different radii/speeds,
//                ring dims and shimmers, slight hue shift (amber tint fades in gently)
//    speaking  – orb breathes with speech rhythm (fast scale 0.46s),
//                waveform arc segments pulse around rim, rings flicker
//    success   – overshoot bounce (CSS), burst sparkle crosses (4), rings flare
//    error     – gentle wobble (CSS), amber rim tint, worry-mouth, calm not violent
//
// ─── BORROWLY ORB v2 — glassy premium floating orb ───────────────────────────
//
//  Design goals: layered glass gradients, inner glow, outer bloom,
//  floating particles, cute face, distinct per-state animations.
//
//  Layers (inside out):
//    1. Deep radial body: navy-black with a central blue tint
//    2. Mid glass layer: subtle lighter band across the middle
//    3. Colour rim bloom (radial, clipped)
//    4. Top-left gloss specular (wide, soft)
//    5. Face: wide pill eyes + smile (clipped)
//    6. Inner crisp rim ring  (1.4%)
//    7. Middle rim ring        (2.6%)
//    8. Outer atmospheric ring (5.5%)
//    9. Per-state extras: sonar rings, orbit dots, sparkles, waveform arcs
//
//  States and their unique signatures:
//    idle      – gentle float (CSS translateY), soft breathing scale (SMIL r anim),
//                rings fade in/out slowly, occasional eye blink
//    listening – sonar rings expand outward (2 staggered), orb scales up 4%,
//                rings brighten, tiny floating particles (4 dots orbit slowly)
//    thinking  – 3 sparkle dots orbit at different radii/speeds,
//                ring dims and shimmers, slight hue shift (amber tint fades in gently)
//    speaking  – orb breathes with speech rhythm (fast scale 0.46s),
//                waveform arc segments pulse around rim, rings flicker
//    success   – overshoot bounce (CSS), burst sparkle crosses (4), rings flare
//    error     – gentle wobble (CSS), amber rim tint, worry-mouth, calm not violent
//
const OrbSVG = ({ state = "idle", color = "#4F9EFF", size = 56 }) => {
  const cx  = size / 2;
  const cy  = size / 2;
  const R   = size * 0.415;
  // Stable IDs — keyed only to size, not state, so React doesn't thrash defs
  const uid = "bv2-" + Math.round(size);

  // ── Face geometry ──────────────────────────────────────────────────────────
  const EW   = size * 0.112;   // eye half-width  (rx)
  const EHo  = size * 0.072;   // eye half-height open (ry)
  const EOX  = size * 0.150;   // eye X offset
  const EYc  = cy  - size * 0.045;

  const ryOpen    = EHo;
  const rySquint  = EHo * 0.24;
  const rySlit    = EHo * 0.18;
  const ryHalf    = EHo * 0.48;

  // Mouth geometry
  const MY   = cy + size * 0.118;
  const MRx  = size * 0.150;
  const MRy  = size * 0.055;

  const mSmile = "M "+(cx-MRx)  +" "+MY+" Q "+cx+" "+(MY+MRy*1.1)+" "+(cx+MRx)  +" "+MY;
  const mWide  = "M "+(cx-MRx*1.1)+" "+MY+" Q "+cx+" "+(MY+MRy*1.7)+" "+(cx+MRx*1.1)+" "+MY;
  const mFlat  = "M "+(cx-MRx*0.6)+" "+MY+" L "+(cx+MRx*0.6)+" "+MY;
  const mWorry = "M "+(cx-MRx)  +" "+(MY+MRy*0.8)+" Q "+cx+" "+(MY-MRy*1.5)+" "+(cx+MRx)  +" "+(MY+MRy*0.8);
  const omRx = MRx * 0.82, omRy = MRy * 1.05;

  // Per-state face config
  const CFG = {
    idle:     { lry:ryOpen,   rry:ryOpen,   lrx:EW,            rrx:EW,   mouth:"smile", sp:false },
    listening:{ lry:rySquint, rry:rySquint, lrx:EW,            rrx:EW,   mouth:"wide",  sp:false },
    thinking: { lry:rySlit,   rry:rySlit*1.4,lrx:rySlit*0.9,  rrx:EW,   mouth:"flat",  sp:false },
    speaking: { lry:ryHalf,   rry:ryHalf,   lrx:EW,            rrx:EW,   mouth:"open",  sp:false },
    answered: { lry:rySquint, rry:rySquint, lrx:EW,            rrx:EW,   mouth:"wide",  sp:true  },
    success:  { lry:rySquint, rry:rySquint, lrx:EW,            rrx:EW,   mouth:"wide",  sp:true  },
    error:    { lry:ryOpen,   rry:ryOpen,   lrx:EW,            rrx:EW,   mouth:"worry", sp:false },
  }[state] || { lry:ryOpen, rry:ryOpen, lrx:EW, rrx:EW, mouth:"smile", sp:false };

  // ── Ring radii ─────────────────────────────────────────────────────────────
  const RI = R + size*0.010;   // inner crisp ring
  const RM = R + size*0.032;   // middle bright ring
  const RO = R + size*0.068;   // outer atmospheric ring

  const rimCol = state === "error" ? "#FBBF24" : color;
  const fc = "rgba(255,255,255,0.96)";

  // ── Listening floating particles (4 dots at different orbit phases) ────────
  const PARTS = state === "listening" ? [0,1,2,3] : [];

  // ── Thinking sparkle-dots (3 orbits at different radii and speeds) ─────────
  const THINK = state === "thinking"
    ? [{ r:RM+size*0.04, spd:"2.2s", sz:size*0.028, op:0.85 },
       { r:RM+size*0.10, spd:"3.1s", sz:size*0.020, op:0.60 },
       { r:RM+size*0.16, spd:"4.0s", sz:size*0.015, op:0.40 }]
    : [];

  // ── Success sparkle crosses ────────────────────────────────────────────────
  const SP_POS = [
    { x:cx-R*0.72, y:cy-R*0.76 }, { x:cx+R*0.78, y:cy-R*0.68 },
    { x:cx-R*0.80, y:cy+R*0.52 }, { x:cx+R*0.70, y:cy+R*0.64 },
  ];

  // ── Speaking waveform arcs (5 arc segments around the rim) ─────────────────
  // Each arc is a short path segment at evenly-spaced angles around the body
  const WAVE = state === "speaking" ? [0,1,2,3,4] : [];
  const waveArcPath = (idx) => {
    const a0 = (idx / 5) * Math.PI * 2 - Math.PI / 2;
    const a1 = a0 + Math.PI * 0.28;
    const wr  = RM + size * 0.012;
    const x0 = cx + wr * Math.cos(a0), y0 = cy + wr * Math.sin(a0);
    const x1 = cx + wr * Math.cos(a1), y1 = cy + wr * Math.sin(a1);
    return "M "+x0+" "+y0+" A "+wr+" "+wr+" 0 0 1 "+x1+" "+y1;
  };

  return (
    <svg width={size} height={size} viewBox={"0 0 "+size+" "+size}
         style={{ display:"block", flexShrink:0, overflow:"visible" }}>
      <defs>
        {/* Deep navy body — slightly brighter blue at center for depth */}
        <radialGradient id={uid+"-body"} cx="50%" cy="42%" r="62%">
          <stop offset="0%"   stopColor="#0E1F38"/>
          <stop offset="38%"  stopColor="#091628"/>
          <stop offset="75%"  stopColor="#050E1C"/>
          <stop offset="100%" stopColor="#02080F"/>
        </radialGradient>
        {/* Glass mid-layer — lighter equatorial band */}
        <radialGradient id={uid+"-glass"} cx="50%" cy="58%" r="52%">
          <stop offset="0%"   stopColor={color} stopOpacity="0.10"/>
          <stop offset="55%"  stopColor={color} stopOpacity="0.04"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </radialGradient>
        {/* Colour rim bloom */}
        <radialGradient id={uid+"-rim"} cx="50%" cy="50%" r="50%">
          <stop offset="62%"  stopColor={color} stopOpacity="0"/>
          <stop offset="84%"  stopColor={color} stopOpacity="0.22"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.52"/>
        </radialGradient>
        {/* Top-left gloss */}
        <radialGradient id={uid+"-gloss"} cx="30%" cy="20%" r="50%">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.45)"/>
          <stop offset="48%"  stopColor="rgba(255,255,255,0.08)"/>
          <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
        </radialGradient>
        {/* Amber error tint */}
        <radialGradient id={uid+"-err"} cx="50%" cy="50%" r="50%">
          <stop offset="56%"  stopColor="#FBBF24" stopOpacity="0"/>
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.30"/>
        </radialGradient>
        {/* Thinking warm tint — very subtle */}
        <radialGradient id={uid+"-think"} cx="50%" cy="50%" r="50%">
          <stop offset="50%"  stopColor="#7DD3FC" stopOpacity="0"/>
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.12"/>
        </radialGradient>
        <clipPath id={uid+"-clip"}><circle cx={cx} cy={cy} r={R}/></clipPath>
      </defs>

      {/* ── Outer atmospheric ring ── */}
      <circle cx={cx} cy={cy} r={RO} fill="none" stroke={rimCol} strokeWidth={size*0.054}
        opacity={state==="listening"||state==="success"||state==="answered"?0.58:0.20}>
        {state==="idle"      && <animate attributeName="opacity" values="0.20;0.06;0.20" dur="4.0s" repeatCount="indefinite"/>}
        {state==="listening" && <animate attributeName="opacity" values="0.58;0.82;0.58" dur="0.90s" repeatCount="indefinite"/>}
        {state==="thinking"  && <animate attributeName="opacity" values="0.20;0.30;0.14;0.30;0.20" dur="2.4s" repeatCount="indefinite"/>}
        {state==="speaking"  && <animate attributeName="opacity" values="0.34;0.64;0.22;0.64;0.34" dur="0.48s" repeatCount="indefinite"/>}
        {(state==="success"||state==="answered") && <animate attributeName="opacity" values="0.58;0.90;0.58" dur="0.55s" repeatCount="1" fill="freeze"/>}
      </circle>

      {/* ── Middle bright ring ── */}
      <circle cx={cx} cy={cy} r={RM} fill="none" stroke={rimCol} strokeWidth={size*0.026}
        opacity={state==="listening"?0.92:state==="success"||state==="answered"?0.96:0.68}>
        {state==="idle"      && <animate attributeName="opacity" values="0.68;0.44;0.68" dur="4.0s" repeatCount="indefinite"/>}
        {state==="listening" && <animate attributeName="opacity" values="0.92;1.00;0.92" dur="0.90s" repeatCount="indefinite"/>}
        {state==="thinking"  && <animate attributeName="opacity" values="0.68;0.88;0.42;0.88;0.68" dur="2.4s" repeatCount="indefinite"/>}
        {state==="speaking"  && <animate attributeName="opacity" values="0.68;0.96;0.50;0.96;0.68" dur="0.48s" repeatCount="indefinite"/>}
        {state==="error"     && <animate attributeName="opacity" values="0.68;0.25;0.62;0.22;0" dur="1.0s" repeatCount="1" fill="freeze"/>}
      </circle>

      {/* ── Inner crisp ring ── */}
      <circle cx={cx} cy={cy} r={RI} fill="none" stroke={rimCol} strokeWidth={size*0.014}
        opacity={state==="listening"||state==="success"||state==="answered"?0.98:0.82}>
        {state==="idle"      && <animate attributeName="opacity" values="0.82;0.60;0.82" dur="4.0s" repeatCount="indefinite"/>}
        {state==="listening" && <animate attributeName="opacity" values="0.98;1.0;0.98"  dur="0.90s" repeatCount="indefinite"/>}
        {state==="thinking"  && <animate attributeName="opacity" values="0.82;0.50;0.82" dur="2.4s" repeatCount="indefinite"/>}
      </circle>

      {/* Listening — 2 sonar rings expand outward */}
      {state==="listening" && [0,1].map(i => (
        <circle key={i} cx={cx} cy={cy} r={RO} fill="none"
          stroke={color} strokeWidth={size*0.020} opacity="0">
          <animate attributeName="r" values={RO+";"+Math.round(RO*1.42)} dur="1.6s" begin={i*0.70+"s"} repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;0.50;0" dur="1.6s" begin={i*0.70+"s"} repeatCount="indefinite"/>
        </circle>
      ))}

      {/* Listening — 4 tiny floating particles orbit slowly */}
      {PARTS.map(i => {
        const pr = RM + size*0.08 + i*size*0.04;
        const spd = (2.8 + i*0.6) + "s";
        const startAngle = (i/4) * 360;
        return (
          <circle key={i} r={size*0.018} fill={color} opacity={0.55 - i*0.08}
            cx={cx+pr} cy={cy}>
            <animateTransform attributeName="transform" type="rotate"
              from={startAngle+" "+cx+" "+cy}
              to={(startAngle+360)+" "+cx+" "+cy}
              dur={spd} repeatCount="indefinite"/>
          </circle>
        );
      })}

      {/* Thinking — 3 sparkle dots at different orbits */}
      {THINK.map((t,i) => (
        <circle key={i} r={t.sz} fill={color} opacity={t.op}
          cx={cx + t.r} cy={cy}>
          <animateTransform attributeName="transform" type="rotate"
            from={"0 "+cx+" "+cy} to={"360 "+cx+" "+cy}
            dur={t.spd} repeatCount="indefinite"/>
        </circle>
      ))}

      {/* Speaking — waveform arc segments pulse */}
      {WAVE.map(i => (
        <path key={i} d={waveArcPath(i)} fill="none"
          stroke={color} strokeWidth={size*0.026} strokeLinecap="round"
          opacity="0">
          <animate attributeName="opacity"
            values={"0;"+[0.7,0.9,0.5,0.85,0.6][i]+";0"}
            dur={(0.38+i*0.06)+"s"} begin={(i*0.08)+"s"}
            repeatCount="indefinite"/>
          <animate attributeName="stroke-width"
            values={size*0.026+";"+size*0.044+";"+size*0.026}
            dur={(0.38+i*0.06)+"s"} begin={(i*0.08)+"s"}
            repeatCount="indefinite"/>
        </path>
      ))}

      {/* Success / answered — sparkle crosses */}
      {CFG.sp && SP_POS.map((s,i) => {
        const a = size * 0.032;
        return (
          <g key={i} opacity="0">
            <line x1={s.x-a} y1={s.y}   x2={s.x+a} y2={s.y}   stroke={color} strokeWidth={size*0.024} strokeLinecap="round"/>
            <line x1={s.x}   y1={s.y-a} x2={s.x}   y2={s.y+a} stroke={color} strokeWidth={size*0.024} strokeLinecap="round"/>
            <animate attributeName="opacity" values="0;0;0.95;0.95;0" dur="0.80s" begin={(i*0.09)+"s"} repeatCount="1" fill="freeze"/>
          </g>
        );
      })}

      {/* ── Body ── */}
      <circle cx={cx} cy={cy} r={R} fill={"url(#"+uid+"-body)"}>
        {state==="idle"      && <animate attributeName="r" values={R+";"+R*1.022+";"+R} dur="4.0s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>}
        {state==="listening" && <animate attributeName="r" values={R+";"+R*1.042+";"+R} dur="0.90s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>}
        {state==="speaking"  && <animate attributeName="r" values={R+";"+R*1.034+";"+R*0.991+";"+R} dur="0.48s" repeatCount="indefinite"/>}
        {(state==="success"||state==="answered") && <animate attributeName="r" values={R+";"+R*1.11+";"+R*1.04+";"+R} dur="0.52s" repeatCount="1" fill="freeze"/>}
        {state==="error"     && <animate attributeName="r" values={R+";"+R*1.05+";"+R*0.985+";"+R} dur="0.50s" repeatCount="1" fill="freeze"/>}
      </circle>

      {/* Glass mid-layer */}
      <circle cx={cx} cy={cy} r={R} fill={"url(#"+uid+"-glass)"} clipPath={"url(#"+uid+"-clip)"}/>

      {/* Colour rim bloom */}
      <circle cx={cx} cy={cy} r={R} fill={"url(#"+uid+"-rim)"} clipPath={"url(#"+uid+"-clip)"}/>

      {/* Thinking warm tint */}
      {state==="thinking" && <circle cx={cx} cy={cy} r={R} fill={"url(#"+uid+"-think)"} clipPath={"url(#"+uid+"-clip)"}/>}

      {/* Error amber tint */}
      {state==="error" && <circle cx={cx} cy={cy} r={R} fill={"url(#"+uid+"-err)"} clipPath={"url(#"+uid+"-clip)"}/>}

      {/* ── Face ── */}
      <g clipPath={"url(#"+uid+"-clip)"}>
        {/* Left eye */}
        <ellipse cx={cx-EOX} cy={EYc}
          rx={Math.max(CFG.lrx, size*0.011)}
          ry={Math.max(CFG.lry, size*0.010)} fill={fc}>
          {state==="idle"      && <animate attributeName="ry" values={ryOpen+";"+ryOpen+";"+ryOpen*0.07+";"+ryOpen} dur="4.6s" repeatCount="indefinite" keyTimes="0;0.80;0.86;1" calcMode="spline" keySplines="0.5 0 0.5 1;0.5 0 0.5 1;0.5 0 0.5 1"/>}
          {state==="listening" && <animate attributeName="ry" values={rySquint+";"+rySquint*0.40+";"+rySquint} dur="0.90s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>}
          {state==="speaking"  && <animate attributeName="ry" values={ryHalf+";"+ryHalf*0.26+";"+ryHalf} dur="0.48s" repeatCount="indefinite"/>}
        </ellipse>
        {/* Right eye */}
        <ellipse cx={cx+EOX} cy={EYc}
          rx={Math.max(CFG.rrx, size*0.011)}
          ry={Math.max(CFG.rry, size*0.010)} fill={fc}>
          {state==="idle"      && <animate attributeName="ry" values={ryOpen+";"+ryOpen+";"+ryOpen*0.07+";"+ryOpen} dur="4.6s" repeatCount="indefinite" keyTimes="0;0.80;0.86;1" calcMode="spline" keySplines="0.5 0 0.5 1;0.5 0 0.5 1;0.5 0 0.5 1"/>}
          {state==="listening" && <animate attributeName="ry" values={rySquint+";"+rySquint*0.40+";"+rySquint} dur="0.90s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>}
          {state==="speaking"  && <animate attributeName="ry" values={ryHalf+";"+ryHalf*0.26+";"+ryHalf} dur="0.48s" repeatCount="indefinite"/>}
        </ellipse>
        {/* Mouth */}
        {CFG.mouth !== "open" && (
          <path d={CFG.mouth==="smile"?mSmile:CFG.mouth==="wide"?mWide:CFG.mouth==="flat"?mFlat:mWorry}
            fill="none" stroke="rgba(255,255,255,0.88)"
            strokeWidth={size*0.044} strokeLinecap="round"/>
        )}
        {CFG.mouth === "open" && (
          <ellipse cx={cx} cy={MY} rx={omRx} ry={omRy} fill={fc} opacity="0.90">
            <animate attributeName="ry" values={omRy+";"+omRy*1.75+";"+omRy} dur="0.48s" repeatCount="indefinite"/>
          </ellipse>
        )}
      </g>

      {/* Gloss specular — always on top */}
      <circle cx={cx} cy={cy} r={R} fill={"url(#"+uid+"-gloss)"} clipPath={"url(#"+uid+"-clip)"}/>

    </svg>
  );
};

// Three-layer bloom glow + per-state CSS animation on the wrapper
const OrbDisplay = ({ state, color, size = 56 }) => {
  const ec = "#FBBF24";
  const gc = state === "error" ? ec : color;
  const GG = {
    idle:     { h:gc+"88", m:gc+"3C", w:gc+"16", anim:"orbFloat 4.0s ease-in-out infinite" },
    listening:{ h:gc+"CC", m:gc+"60", w:gc+"2A", anim:"orbListenGrow 0.90s ease-in-out infinite alternate" },
    thinking: { h:gc+"80", m:gc+"34", w:gc+"12", anim:"orbThinkRotate 8s linear infinite" },
    speaking: { h:gc+"AA", m:gc+"4C", w:gc+"20", anim:"orbSpeakBounce 0.48s ease-in-out infinite" },
    answered: { h:gc+"EE", m:gc+"78", w:gc+"38", anim:"orbFloat 4.0s ease-in-out infinite" },
    success:  { h:gc+"FF", m:gc+"9C", w:gc+"4C", anim:"orbSuccessBounce 0.52s cubic-bezier(.36,1.6,.48,1) forwards" },
    error:    { h:ec+"C0", m:ec+"54", w:ec+"22", anim:"orbWobble 0.50s ease-in-out forwards" },
  }[state] || { h:gc+"88", m:gc+"3C", w:gc+"16", anim:"orbFloat 4.0s ease-in-out infinite" };
  const p = n => Math.round(size * n);
  const filt = "drop-shadow(0 0 "+p(0.06)+"px "+GG.h+") "
             + "drop-shadow(0 0 "+p(0.19)+"px "+GG.m+") "
             + "drop-shadow(0 0 "+p(0.46)+"px "+GG.w+")";
  return (
    <div style={{ width:size, height:size, position:"relative", flexShrink:0,
                  filter:filt, animation:GG.anim, transition:"filter 0.35s ease" }}>
      <OrbSVG state={state} color={color} size={size}/>
    </div>
  );
};


const OTTER_IMG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAABFRUlEQVR42u19d5wdZ3X2c953yu3bJa16sSTbkm3ZEnLBRYtpxhBM2cUJMcTgACGQUBL4QgK7a0oSQsAkNPMRIAZTdgH3Dt51ky17Zcmyel9JK2l7uW3uzLzv+f6YubtXsmRDvhgsMc/vtz9Ju/de7Z175rzPeU4DIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkQ4tdDBLJlZRFciQoQIEV45YAKA+7Z5b7h3O18KAMzB9yKcvjgtj+IOZgkQ37eDr07XG/dr6Ft7mE0i4tP1g9y3j2PB+44M+rRDQzcIALRSFxgmwBp3rCLyTl0uzfRSv/sP58NduB5i82a2Ij992rGNgFp07OGq+3a5F5eN4fdNOTo6miUD9P//dpg2jXFNTx8nogA4wh8Era2t4n/v/gw89LZBTm88wtOiWODkME5vR83U2QnR0gIN/H74c2trq2gDQO3t+tHv/P2VTObWy2t2DWDL2Yy2dibC/+T3oG5ApHvh6Nlo6OzEMADFzHQ6xwUR/kA3Dbe2iq7WVoN5il48ftNff+ipb3yUf3bjB8879vGgrtZW4yR0hFpbW0Vra6uofK0ydg5xhplp3SGu23iEkxU0gxB57eACRpfgf3bdOjqaBQC0tHSqyh/c+fm/+EoynkhK4vf1DQ6PLZzd2Oa4brJm3sJbqmrrJxY0Xe8cY+AdzRLNHbqzpUW0dB77Wh3NzfIF3+tgibMhm5dBUxs02klX3Fyiuxuiew10O019PzLoCCfxxqDutlbZ1N7ul783dO/XM4dHhxaz676m5LhXOI5zdUwAI9kC7FhMVaVj0im5SCZTQ1rxmO+VegGxTkv5cG9t+rGWlna30tvf+89/uVhaMZGZe3nvJS0tRQaIUKYpTABxD7Pp9+qbYwlxVqGIz5Y0etbMxwTRscbd1ga0t/9xGXZk0L/ldeKOZkGhN2Zmse2Wz13ma+9dUN5bPM+flYqZVHRKKLqeZs0MIiGlIKWhDUOyAEsigmUICCHguD5czVtZmD8sxTM/OrJjd1NdOvb3pVJpmTAkScM4UPLoK9e0fu87ra2tor29XQccncVb2iD9Xu8zdsJsk3Ggf0DnlM+HNdPzIH5ECHnfGxfT7rJHb2khFRl0hMDTtbYKCo2p62t/Wz29IfVu7XvXC8ZKSYxCsYSS64K19jWIAEghAoFDM0MKASJAaWYwmBnMrBhEMm7bZNsmxvPu0PDIeL3juCBBMKSA7ysQCYzkvU994Oud/3Yi+nH3885ZmbTRUvLpNZ7PZ6YycpqdBAaO6KLW+GlCi/bXLacDHcyyhf44jDoy6Bcz5o5mSS2dqrm5Wf7TVYs+aJD+u4RtLCgUisgWHGbNmgQITMRaUxCWEUAUXFiiKa5CBObAyMEaRAIQ0KyYpZRSgXgsm+ddvYO0cfcRmFLoc+bXk2Vbfqqqbsmff/H7vZWe+njP29PHieEcznG1f53SdMO0GdIeHdJHCo7+q+bzzDv+WIw6EuFPgo7QmB/+yl+t/MfXz30sbYtvat9bMDQy7ueKJU0gIiIpSAgiUNl4icpeIjBqOs5vEBAaNwMMASLpKcVaK5peXy2WnDGbcq6iZ/cclVsODDExrL7BkTcAALq7Jz+vlhZSzCy6uroMZqZVs6jwhqW07i1nmR8xDHn+cL+6L5YSjcmE+OVdm713thCpjo7TPzUeGfTxXhkgbm0VLS2d6on/+MiH6zLxx2KSLh4eHfMLRUczwyCQYHAQrTGDw5CNqMJ8icFhLEeh5+bwgRx68fLzhBAkhIBTcjEtE8dfXXMxlsypR/9onh3H1cpXC054vBLppqYmn4i4nHxp7WLjzUtp21vOkldnR/3vZTJCGjZ9/5fPl85raSHVeppnEiODPs6YO5ubBbW368du+vB/1Fclvul5Xnwsm1das8EMEZLgSU8b3gIQouyRy5SDQh8NBM44fPzkV8W/w+cRCIViCemEhfe+aRUWNdaQ1loIQ25/Se5IxESk25vI7+hg2doGuma5+Zfjw/r76RqZFpA337uTbbQBp7NmHRl0hU10djSLls5O9cR/fvS702tSHx2fyPme5zGBpdZcwRkw6WEZBDCBy+YsAmPlqZtkknFwhQFj0vxpynuHXNspeahJx/WfXHGuLPlqv5GK3wOA2h555LfiwGVu3draKnbvFx8e6Vc902fKCwH17vZ20q3d3act9YiCwgrO3NLSqR676SP/Pr029Ymx8ZyntDJD2wWDQRAo+zYiAnRAKqiCRpSvakAnAtdMNOWlOXTZQkho1oDWoRcnkBBTzyOh0glbDo3mbr/yU995W/n3+13eU1cXG01N5N+z2XtNus74zeiQvyEzZKxeswaKyrwoMujT15gfvelvrq3N2D/N5Qu+1lqW4zuaJCShV6XgK9DhygYNgET4SAaBJo13ijkH32PN0EpBGgKGZQEglAoFaKVhmFZ4cwDMrG1TUtEXb7vib2+6o6ury2hqavJ/JxrFLIQQ+raNbnem1riimMOrrj6LephZ0GmYTTwti5PK1WgvVbjDAHW3tsrBzq289tufmUUq902n5GrNLKgiQccARNlYQ9qgJ7kHoyI9F9CHsAKJQsOkkHcQAcpXEIaBmfMXorphGgw7DtYKbsnByJHDGOo7BK0VpGEAYAgpyRT0r10/+MEDTU1Nzu96Lbq7IZhZxyz6bk0NrlCOdzmAnu5uCACnnUGflhw6DJD4JWU5gJva2/2Wzk7lu9n2TCJWWyp5etLVhh6VqGykNMWLGZMcmst/Z4QB41RAWH6NMueWloVF56/GrMVLYSVTgJSQpoVUdS3mnbUcS191IeLpDHzPA5EQjuuphElLjeLOjz16mBvWru2In8gLn9Sg1wRGa8vSo2NDWvlaXAwAg4Odp2WV3h8l5SjT2h+0tsYa09n5lo15Nvl3SMBSSoGmwriKq0THSHOVxXBlOW7SiEMFg6duMBAAzy1h3rJzMW3uApQKOSQSCQhByBecgI5wQDk8t4QdzzwFJ5+HNA2w8lkL023486+P5oEbn/7yu382/4Irjflr3mecPY2OvPjNHdxoXV1seLP9/ZYUg2sWyvODw4XpdOPRf3QqR2trqyCAf/3Vj90wK3ZkQ26kf1N+fPx+yzBspTVRQJDDAI4meXOlMsFlr1umHSSOCQgnjZzLd09grFY8juq6englB8mqauzYdxhPPP0cEskkiAhCSijfg2VZmHf2cpi2BUMKEEnKZ8et/b/+8YxNv/yvD46Njl98uHdvoiRR++xh9ej6Q96VANB6gs6c8NQQTU3kp0yx3hRIVd6rkYd+BfDjF9AJZupZD2PVKvJelGaE9RC3fe66z06vzdyYKzo4OjSB2qok6mrTobzMk8ZYphtEFZryMdbwQi8der5jvDmIwFqhetoMzD37XMQsibUbduLz3/gFGITXrF6CT32oBY5TAoX/vzAMWIKxdeNG9Dz9HGxLcN3C5br26r8XJBLfXT2LPgQAPX38MYJ+a60rrpo/H6WyelF5ncpqx7pe1a6Azw0URjLXnNWQPR0bBIxTzJjF+vWQALzjzlVeBXg7d7KNxcASotKJPHNLe7u640vvP8OdyH5236EB1TeSRdw2xaK500kpJqIp9ssV5qo8P4yfgjhRGAJSmkGWsKxqTJIUmnyuYUiACL6vASJIywaIYJgSv7zjAay+9HKsufzV+NN3tmDNJStw0XmLkS8UIUlAeyU8s2UHHEdj6ZlnQLp50lwQzJJjCfzluj5en5yJ/15OdFPPAf5NPh9wZWZg/SA3dndjkJk1Eek1IY/WQt0rWPTOPrPe+W2C5sigX2bPvH49ZLZuyqBbmUU7kX66lxcy6Y+UkvjaL9rQV64bPi48EgD06HDujVW2MLcfHfLveHKncfHyubj0giXIF5ypjF45ENQaWmtk6mqRqauHGYvDd32MDRxGdmwUhmGGvI0mNWbbMmEaEoWii5GJAmzTQF1tBvlcHsWJMWjlAyKBRYsW4tu33Ionfn0f0pkM1j+3FZesXArWGoYt8dzze2DZMVx86WqMHR3Axscfh5sdJHfbM0jPXsSmaX93bH9iec8If25VLT0fyoUEBoo51WIsQIbI+HxrhTx38RxrHYB1YZqcIoP+A2PVKvgAJnXYNd0Q7YD2oa6d0Sg/PtiPW9rb6WBQiYYTJiEKpVJdjAzdNzwBpRRm11eBlQYzIMRkRgRKKVjxOOaeuQxVdbVB0gMCAKFh1kwMHOjF0QP7A1oRlD8jEbNwsH8UTz7fi8ODYxjLFgGtsWzxbLzjdStRVVMFIobv+bjyspX41i13Yu/+Q9AMLJw3G+wrkNbwikUsO2sxtLDw7NObsHf3XgwdHUTCYHhbHqMdew+oZEwI6eXP+MAHbhgHgHW97qonCXsvIRp5dJ8/YUp505N7+LsXE/W3Mou2kCc9tTc3bfsQCmfWI3c6cuhTxqBP5E3WrAmMljW9rf+IPmxKsRMAmptPoK92l6Ngc8+E44lkzNKpmIlptSkorYPgLeS7WjOElFh4zgqkamqhPBfK92AbAoIIRV+hcdESyFgCB7Y9DyKJeNzA+u2HcGf3JjiegmFISAI8X+GuRzbirPOW4d1XrMHEWBbFQh5LFzTi6+0fxk/v7MbKZYtw5UXnopgrQHCocDOwdesuaM/FinOX4mh1ApwbxNjSC1Gz7DUiI8G66M955vBffEIa8i634AybQrx34xG+NVcsrZWm5HEH5zPzA50Alb10aysPog1o/629MxPzqUNPTlmVI8x08d07+Cw7Rat8X/981SwqMLM80cUP6yAob+Le0bxzdMH0GmP5ghk6ZRuBdiymqt8YGnPPPBupqmp4JQdMAolEAkcGR7F9zwEkk3G4no/6xhlIZjJg5eHw4Dhue/g5aGbYloTrecg5JTAAKYCg6D8g2oIEisUSXn/ZBfjhTf8HH73+GsB3gzQ4ESAEWCmctWgWzlm+FA2NjZACUF4J40WNQh5CZR1iMs6RKfnvvoszL5of38ck73VV0bYM2yw6Wmmt1xARlwfvAEFL1u/Wbxho+q2tp0aV3ilr0GGmCxbUlWwSigoPAAA6TyrncGtrK33ya50jRjx9/fj4xECVoZBJJVhXKHC+7yOeSqO2cTaUVgARYraBJ9c/jxs+8y3c+N37cetdjyGZsKE8H42LlmDmGUsRnz4Pg6PjyJdc5B0XIEBKgcHRCVxwwTJc/bpXo5DNQYggSSOEQL5QQm48i3w2H2QeKaznIAEyBHoPHMBTT2/E44+tw6ate7H3yASckUPw82NwZAzM2svnocYLquHZg7zYd7z61bMTByFKXsHhZy0b192+jdODg+D/6SyPLmbjwfX5madKb+Ipa9CDawJOqJkvGRuBLmljMwC0bTm5wtre3q6bm5vlJ7/Vef/Z1//zj898/buEFKRZT1W6gRmZujoIKSZvBUMKfP9n9yORrsEX/u3f8Z0f34t9+w/AMiVS1TWYteRMvGrl2bhw5dkYHJ3A2EQO+byDXL6I2poM2j7xHiRiNhQDUhpTnloAgkLvTQKQEhASJASUZixYuABXXLYai2bVoSFlom7mfBSSM3Dkmfuwt+chgH2KWZAQmFmCP6uqXj7w9EH/b1fPju2I2fKfU7ViJvm6vaWF1Pr1MH4Xoy7PyeM96jP1ixKb7tnuf6pS644M+n8ZzYBmZmLQmZ6rjjZmMQAAbW0vnjJobu2QPQeLr1mw8uIrVr7nkxyraSDle5NdJEIKpKprpsrjwNCaYBgWdu/Yho9cfx1y4+PYfWAAVjwOrTS8Yh6mJHzxMx/ALd9qw999+Fq8evVyLJw/G1/7/EfQUFuFiVweliFQ8rxJjbqcKtcBDwmoRvh7EAiaCYWig76DfYjFLBSLJbizX42GS/8UNbPPBjPD14BmPlOSMa5ZJA1T3tRzkJuaFtDt/X3qkekzxcfv3crvXbWKPCLi1q6u3ylu8hUZZhx1psDnu/bxjHYi/UqmH6ekQZclp7aASUwjwuFVq8h7MSmqLFW96xxyNZttloGV2bGSlnZKlIuKCIGXllYMkwozM4QkXHjBmRgdz+Jo/wBKno/ahoZy5Wf4wQdKyfIlc/HOtzThy5//KK68fCXYtGFXV6G2oQr7DhzCD396N+yYjcn66nKihoMqPNYKWmsopWBIwr5t2zHcPwSfJXZs24ojt/0zJAGphlkgYcp8DgDo9Yr1+/NZrUwLrFh9vKeHTcPwbpgY13vtKvywY6P3xV9t5br2pia/fC1eymEATNoTN/Uf0A8LYJdvBnLpSzmNyKD/p2gDRBC0vGSdcGcnBBHx4/v864yYXDo+ofwC28I1UzCkmEpnk0DYug2i4M9ivoCWN12C69/1RjTU1+D9174B554xC8WiA0FTpaPJVBKe66LouIAVw8joGP79X27GLT+8DTd/7xf44c8fwBUXnwfWClPVTTxpyFTufCHA9z0c2L0Lu7duh5QSo2NZTHgGkvt/jfyj34cHQGtFWmkwZINhib8GgdwSiEHnFRvGU29cHN89NirekB1TO+tnGZ9Rvtpw6wb/g+XirRejD4FjIH7jchp57WJ5ZSEpV79uNg2/0hMydCp7aGamh3apPT6jsO4n8ty2Npywyi54PLBzJ6x+S21OpOQZuXFfTZAh4893IHOwG1rGAN/FrKXLUT1zLpxiQBEMQWBfQRoStmUhW3CQTiXglHzocpocgJAmntqwDfNm1SMdt/DgYxvwzANdOLc2ja1D47jsmtfh8osvQDqdRNFxQ4ZBECJoHnFLDoq5ceRGR1F0HCivBBISfQePYnxkHFv29qPkK8RjFrSTRc1rPoxlb/0LSNeHhmBTgG2DSZAgITjHvjj3wDwcaCFStzyRnRZPx74kbeP9MID8uLpbloo3/NnF6f5ycuqlrnWkQ7/MmnQ5A/bQTn+rIKxZ1owEEeVO/gEQT0iOKY1EoQBWzORrwKtaCPQ+jLznYXhoDP2lbUgfHASzxpKFs9BQXwufNbSnUXA9WKZEoeCApAw8LBFYM6QkwHNw210PAyQwoyaNP3ndRVCexmXnnY0lZy9GoVCE62lYlgXfdVDMF1HIZpHPTsB1cpBg2DELNVUJmFYG8ZgB2xL40TM7kCv5SNgSWikIO4WJx7+H0Tlz0Lj6SmjHJ2ZBviIIYr86I1K5cf2hFpKf7uraF2t6dXoAwA0/We/c6ZPxndpp8s0jg/GHv/dE4U03EPW+mFEH1/LU0aJP2QL/cpZQMe6vrpVX07B3HjOv7eyEAE6cJXRcaLaghAC52mQmYDjnYKx/HELGYAlgxTlLMGvBGSAwRoaG4PkaIqy4E4ICqVhWVN+F6ohbcnHFJSvw6ovOhwYhbgk4JQ8kDRhSIF/yUSoWkR8fgVMswisVAVYwpEDCNlCbqYZhmGBWUJ4L3ykhW2RUZRIwbAvS9SAFQZTrnYSFXZ1fRCxdhYazVkGVFDQTGCwnxpSOxeljj+7xHrt8kXl3Tw+bd2XBf7aS7vz+k862kQH6caZWrh5T5t13b+LLrwbG2l7UExPTKXKWn7Icupwl9D3nF8pRviHoL4iI0Xxs8mXDPq4uU6tXn4mcJBoUBlDyCzyx4zHktULt4lWYVx9HfV0GBhT27evFnXc/hB17DsKOxwJJTQRfJOSxwRwYzApgjXzRhe95gFbIOz5cx8HAoYPYtmkTtq5fhw1PPoq+3VtgcBH1dVVonNGA+roM4jET2vdQKubhOg600qBQykulM5g7qwFOyQcgyp2NEFICysfOX34FXi4LKQm2wRBEpDST55EVi4ufPLnPW7NqFXnL1oBbu9h438WxXeyJNw0P+ltqG4zlQ453S1sbCKdJbfwpa9BExB3M8s3LU0dLDn8vXW3c8OQ+nt9CpCpkJR4DHADc0RFkEImwzzAALuVQNfMs1Cy/AvkZF0NCwYfE/Q8+hh3bd2P1+WfikovOR//QRKAPE8BUltUArfwgkANgGiYsy4IgoJCbwNDhA9i3fQuee+ZJbN/wFEYO7oDhjmF6TRx1dRmk0wmwm4dTmIDrOFBKg4SEkHJytAFRkFlk5WHWrHroUEWUgiANCWINGDby/fuw+4EfwJMCWjFsk2AYkpyS1hoibdjiV0/38sIWIoU10K1dbLz3QhqGUi25MTWYrjPfPPcq53oi0qfDjpZTWuVoBjSYKVt02tjDLQkjKFwqy0pExGvmw630PkTYDwCx9DTmeD28MRdHp1+CvU4K+/YfQn1VBivOXogZs2bi/vsfxuDgMAzTCgyKNYBAiZCGASJCqVjE4JE+7N2+GXs2b8DhvdvgTAzC4gKqYhqzpmVQV52AIA3XKSKXzaLkOAAFdSGTkw0qxhiUa6oJgOsUsWBuA5IJG56v4CuNcg0VKwVpp9D/9F0Y2bcHvjRArGFJhmmSKBSUEoaoIUP9Yt0hrmsDuG0NVGsXG++/KLbVK6mPag1Yltl696axmpZQ248M+g/opRnAW89N96+eiesd6H94rJcXVtYeEJEmgLdsAW9mtghYpXwAWhH7PlTMQt+zD2FzaTYWzJmB2oyN3Vu34Y7bHsCcWTOw4uyFcBwHJASEIHhuCaNDA+jbtxv7tm9G397tyI8eQdzUaJxRh9lzZqKuvgapZAzseyi5LlzPB2s9mYlUnh9U9pU7YLSe7A7nSvFJEEolF9UpG7U1KYznHFiGCGq2y8NqhIBXGMehtbchrwBfMTQDaYtgm0Lmc8pPVsnzldY3AaDOToj2NVCtXV3Ge1fbP58Y9h5onCXnlCj1pwg4tIgM+g8tPTLTU4ewHIRXlRjVoZc+hum2t5OWQ7AZWOh7gRylTYnRLY+imnNIvP7j2NFwNVRxAvt6+1AaHQaVCujbvw8CGqVCDr07t+DQ3p3IjQ3ClD7qa5OY2ViL6dPqkUnFAe3BdQpwnVKgZRtm4IWnbkCAGU7JmZq/MZnSmdKky+pJuas8Ho+jrq4amYSJmG1Cax2cFoyAb5sxFPY+jdGhCUx4EkoFcmLGBhRDTIxDG4TXbhxDpqWFVGXkl7bo31WJoTS/N5x99wK1g4MWmFPCc5/yYwyISDMzre/HNneauCLOpXkVdjyZVAGgHO2da1lyWraoGCTId0oQdhWqz78cI+N5jC55MzYM7Uedfggzps3Atk1bQATUNc5EIkaY2ViLZFU9BHGgRPgefNet7AqYbNeShgnDNOH7HkiIwPAoIMJOIQ9dVRX0xpQ9M09NCStPURJCougzfnHH4xgZHEN1OoGSqyrffDhjwYI3MQCM7Md48lzEJcNQhOoYwxQMIggNHs4fHZp8cjljCODh25/3n0skxCrnTCwmou0vmNnBjF27YAEoRR7692TXK1dCGQbeycI+r8KIJ8l2cIKbQkpha81QmilmmqiZfx7GJ4qANCFyQ+grmtibj2PnngPQJCEMEwf39WJ8eASZqgzcYg5OPgvPDT5bERYTlT/4yQYuAmKJRFCroTRIEIQ0EE8lkU5nAF1u3qroR6xId5UpymNrt2HPvqPwlYanNDRzGCBShSMnOIUCCsOHAQE4noavAcWElC2gFSCAunSqvuqYRGt3tyQiBYmHGxqESNhqBQB0VsQc4ZoL2WeCToWVcae8hw7rn9WT+/3PxuL0acHibADYcoKqO9/FTDMGWJK45IOYAckeTAnANDGyfwfMGUuRe/5ubMsNIx7PoqEqAcUAmSZcxRBCBLQAFROVMDWBFKEX1lrDsmOIJ5KQgmDH4pBmLFT/pgqTKm15ch6eZpiGxMFDAzh0aACppI2CEyR19OQAkMl7CAxAK4WJbB7pgHqDiOBpwJDQcRvkF+jW8+bQoVDtUQCwbM2akPjQkwA+bhBdAOBnx1/iwTXgswdgrA/0fR0Z9MtnzARAP9bLNdJUf58voOvSBXTg+COzebJuTmlmCUsClgSKfrl1ysBovojk/JXgfevAagR+OqjLODI4gULJx/BYAZdm88gkbQQ9ryI0ZB0mOgJDpKkxXhBEqKmrB7MGMyERk9BaoeBoSDk5y2bSHQbGGU43FQK+8nF4LA+lgbhlhDUnCFomwxlkWjN8ViAhQVYCng+wAAxiaCZAM8kYyGU+CgANDRV6c1g7Xm3LvZ4DuErPBYAtFXQtDLA59W54c6e98rXqU51yCCJiyeova2plWin9tXBp/TEXvtwMAKDeNBnMrE0ZZN0EATFTQAqCEYsBB58GUbBcwjQEDEMgFTeRyxdxqK8fhmmGQ2Yqxh3wsfXUCKf0g4PgTTHBNgmPbRnHpl4H9TVxWKaA0jhuTCkq5ngA6XQS0pCYXhVHTcqGqvj/yrxbaYavNLS0YNbPg1KAqwiKCb6vGZJEIa+HYMhHgKlJSpWnmLZwtJBlCEHTAi5y7EVuawPFF0NhS6RyvJzumQDori42lMKHB47qbf3P3vZIyCuPORbLzQAKvNMpEUvDMIQETBkEVaYETFNCOx7E0O4gXU2AIIIUgJQExYwdew6jTJeV0mCtJwc2BvQhMGBdnigKQDGQigk811vE39/Sh499vw//cOtRHBhyUJOWME0JxUEXCyrHOpJAseTDIoJhyIA3a4bWOpSpGVozFAjwSxANi+FWL4TnelAgKAZ8Ji0MQdpH3+qZ9AwAnKhmo1AopaVJAOCe6FJvGUA8DdCyZVCRQb9M6AjLQWPzvJX10+U8H/yTlpYW1d0NebLxVkJzVisNpfWwAGAKAhEHOrA0gXw/eOwQQGZonMHSH8/X8DRj76FBOK4P25KI2TLw0nqyETEwcM2oGJkEAYavJf7ljgm8/ZI6fO+ji3Dw6Dje89Xd+MqdoxhzgOq0GVIQgqDgy/M81GTiyKTiGJ4oYjxfwtGxAlylocNdLV74d9d1URBpCDsG31dQTJNGLyQgBXYxMx1fmL9sWXCS2RB18QTAig8BwLK2Y0+4rY+guLcTledJZND/2yhzQU3yKl8DlpQPAcDg4AsvepkTCsNUSvFaT4tXMdAvgySFVpqhQZDFIcDNAcIIa6IJliGRSdpIxy1oT+H2O59Ax+1P4LF12xFsbyt75/K0pTDQIwHNhKo44bsP9MNVhL++eiaWTJf4zgfn4gvXLcD63Xm896Z9+NGjWRRdFfDw8HfWzLBsA1e95hwIQ4KZMa0qAUMSlFbwfA3X1/B9HzmPUNz/LIr9vZCWBUkaMpDrmIIZoweJiNesOfbz3tLQTQBQ8M15hg0ISXsBoLKpFggGqLe0kDoVxu+euk2yIRdk4NLBAe0c9bHjZOpG+ZhNmNipIT9p+Lm8JCR9Fch3msOgzslCIOi8DmxSTCZEGqoSyMQtHD46jL7Dw3jyqe34zWObQ89apgpTO1WUYiRtgc19Cj/sGsAn3pRC0iYMTXjwNOEtq6vx04/NQMuldfhCxxG0/ewwDMOA5vDEQCD3zW6swflnzUax5KHglJDLl5Av+ZgoehjLOxgYywfyojOC/LO3wbQELOJjJ6ICxRNdw2WDgcpRcP1LCg4A8HOVFC3KFP4e1Y12It3Tw2ZJ6TMV+NDG/d25MIA56YeR74UT87GDzVSamU2tg6BQMUMQYIaNL0EmLuSoWkMpDc8PvCIoUBp8MHo29yJXLEHS8VoyQRBDa4Wv3JPFGy6oxZXL43BLLurSEhNF4Mu3D+PZfUVcfZ6F2dUa11xYN2WBk5P/Cb4CVp4zD1e+einmzqpDTU0SQxNFDGeLcDwfhhQwBGDFM+Dt9yOWOwoPxmRLWHCD8eALs39MLS2k7t3JNhhXHT3qlwrKeBYAtrS1RQb9h0Ahg2pP03Rf09Fy5uvFitCzKyer76BBMCTBNAK1gzUAOwPFNBnUoWJCf3k8LjMjW3RR8jS0r9C9dmugTfPUaayYkYxL3Pp4Ds/vy+GDb5yGgXEf//jjQ/iHW/tx4y8G8O37hvCl27NIxCzMrE9DM8OAH/QaVqTFGUAqlcDK5fPx2ovPwDtevwJzG2thSgHblDAlIWYImFaQLRx57kEoKeC4DCmCojwQvTZUeyZ/yc4OCIBpeMJbnak1FiqfH3vH2XSktZUndyFGBv17RlEEyRHGb5fBagBE0iw2xHwMCcJoIgYIAhtCBCO47BpoIxYGhFO6cLn/j5ghwKhJxVBXlUBtOobde/sxkXcgJ/ejBDdI0WVs2leEEMCYY2DtTgf39Izhye15bO3No7GaMZ4rwrJMLJ2TwCObhmGEq+B0OeEyWa1EMC0biVQaMxqn4awlc+B6PkwpYRsSBECQhjAsHF13O1QuC5clwCxKAdl47frDPK+9nXQ529c5mQXCe2UMIGH+94kCwsigf49wCiBmhq8ggZcunrF2gVgZ01ctonFToCuVAJclPvJdWLWzwTXzoT13klpM5gJD7VfzFA0ZL7iAYMgwVpqci06EkqfwpXfX4fXnJnH/M4M4f0Ecs+sTYM1IxwjjORerFtqoywgsneZjV79G0aepRZ0cKJOTdq0ZUkowgAVzpsE2DQgS4bjfQGERhgU1egjZ/RvgS4G8ywTWbEh42veml69DayuLzhZSP9nE06Up3jU+oHoNE7cDTM2n+JqKU7t81Moqn8nxFc/q2ge73Dh7sscvWUKljfdvei54sriNADIIwjIEBBSkbQLzL4JfcuBqhBIcVTRoB56z5CkMZ4sYyTqoziQRty34Sk9uD+KQNiTiNi48I4aeHcOYXWfiK+9fgCWzTPSPOqitiuH6K6dhbMLByjOScHwDfaM+bIMqwsvynLtAApRSwnV9NE6rQk0mBdfzg/G+ItCtiQRYaYxufwqegnZhQDG2MYvlq+aYPSEl0wjVDuWqKxqmy5RB+tstyynXETS8cGTQfygPvSk9qhT2mybNHC6U5pSzWi/2nA98YKUPAL6DR3I5PZCISyRM6LhtgksezOVXg6oa4TpFFBXg+kFRkNIaKqjYhGlINGQSmFWbhG3KsEiosj4j0K/zRR9nNQIF38bOQcK5c0187fqZ+Ie316P92ulYsSgNJoGYGQygeb7XQdw2EKgudMyizrLn9lwXCVuiri4D31eTiowoNxsKAxMHtsAp+iJfUtoHFnta/9P6QUwvB9TlayElnV90wAUPvwEzNZ8Gc/1PSYMmIi4vbyfwxkydFMo3VoGZsObF31O5devVZ9CAIPFvNdVBrVDcFiDlwUhPh9H0t7C0C9YaJV+j4CqUQsMueRpaM4azRYw7HlYsm1OxTLNyFTKj5CnMro9jWnUcO/ocVMUYliHwhtWN0Frhxp8fxof/bz+uu2kfpJSor7bhKZ7aLhvOCCkTamYNISVSCRNnL5kJLwxeiQgqVGRYGPDG+0HFYSg2RK6gjUyVuKGQVfd2b0HymGsBtbgw7iPFbl9Y3H/KG/QpW5zU3Fw2IfqNr/HnvsY7QfTTY+SGkz0X0D09bLrAN7Oj+up4Qq4pKV9ZpiFLTgHmma+Dyo3AeeBrsGOxsCajXAjEUEojnYrh0lULMX/WNPiqvJFlavcKs4ZSDDtl4exZFu5YO4jx8Ri6NudwaITAUJhdpbBycTWuv2IWFs+MIWUTCiUVBJiYWuoZcHMByxAYGM6hr38M2WwedZkEbMvARMFB0jJABGgISK8ILowAVdPheBrDQ1oZllyhBRYT0YaOzeVuHgxrDThIer+tXNoGENqChonIoP93oQHAMOVDg0dUFoLfdOuzvPjPgN1tL7FUkoi4q6uLm1Y1FR/d63cZFtZIAtIxgaIv4ZaK0MvfimzXrRgb2g/LjkOKwFGWfIXxnIM/fdX5OHfp3KCWomzEUxuDAm5LAd++/CwbXZuG8eBGFxcsrsZ1V1hYMtPGtFRQJ+KzhOsqeD6HpaVBpR7rqUE2tiXw6Lod2LTlACwBDGYdLJpZA8WAIQWGJ/Koknbwem4JhewE0jMBXwXjNCwbrDx1DoANKWuy8nVPMi3JK6AewBAqdoie7Lq90r34KWvQ5WEzbyHq+9Gz7u31jeZ1A33+x4nMD7d2nbiVqDLKb2oiv+cgXyRM/YmRvGbNECmbUPIEXF9D+hqJdAbFUcD1VTBaN5zUD2aMFjRSVVUYGx1DuWKJw1R4+SM3pIRT0jhrtoH//uhspGICibgJ19NwSj6yThBkCqnDxZ48FYiGzbgMgUQyhid7duHZ5/YhlQyaZRuqkxgcy2Ek52BOfQZKx0EIiv+hFEquj7gCzIBXsmWCHMIcAJjrhqUARD2WTSjk1UUAtredZBlnWd+/YxNPFzF8p+jgNy3n0jdeaupSxKF/R7SFf8YM8yvZYeXFE+I9P97AK9qbyA/7417kiUwM/YVESlRZAsoQRIKAlE2IGQTDtBFPppGxBdJxEwnLgGUasE2BhG3iUN8QHMcJhtCEvX2MqcJ7mpT9GEoBtinheMDQWAm5gg/f1yAwBHGgBocd5YZhwIrZMOwYFBNy+SKe3bQXjz+9C+mkjd2HR7Hj0Agcz8f+/nH0j2YxnHXQWJdCVTKGiUIJngbYsAGEFYUAaQ0Q5BEAeMIJfrWGKuPZwoRyBOHNALB18MTeNyj4Alytrpu3GNdIUu+svP6RQf/veWnd0cGy+Vza5BT5W5lqkZTwv3PvTra3bMFJp84vCxcWkxB3eR5gm4JNAV0uJbVkUAttx0yYkmAIgYRlIG4GikQybuLQ0REMjxdgmAYADcuSMCjIMnI5MOQpr63DjKMo10qHHtgwZTgWmqAZyOYdHDkyhN0792PH9j3Yv+8QnnpmJwxieL7GaLYYNgUEgaBtGohbEgf6x1HyFWKmhEcWzGQNJIICK80czMoxgh2FS1YG16ZpAY0pn5+1BF/cxWx0tpDCcbJnayuLcm2HAd53pA/PK8X/AgCdna+8JMwp31PY3AzdyiwyKeOzI0f8zVUNxoXDE96329tJL1t24m7l8mzp7Ex8s5BVG6qrYSbjsjz2AKYgJGxCKlMFKQmGlDANAcuQMKWEIQVy+RIOD2ZRX18NCAP9QxMYHsvCsg3YthGOyw07WCoMW0gB05SwLAuerzA0PI7de/uwcdNO7N7di/37DuBI3xFMjE8AzAG/9jSSseB0WDyrFmfNrkUyZmDBjGqcu2AafKWwu28EIxNFGKQRq5mBdP1MsK8AAoQk8j34plBDADDYicnKO1vi4VhMzhzbjUacgCC3t5NuCVu23rbC/OWX3o0LWlaY9wNBFV5k0C8DlwaAa86iLJR+z9iQn6uuN6//yQbvW4Gs98Kp80TE3d2QTUQ+Q3+/WNBPup7+aiolQWAtiIO9KImaoIxUEqQgmHLqZSxDYu0zO3HnQxvwq3uexi/vfhq/uvcZdNy1Dr2HRxCPm2CtICTBtAyYpgGQgOszDhwawKbnd+HZDdvx7HM7sXf/EYwMj8MLlw1ZtolYzIRtSYyO54MO8HCsQSpuoW84j20HhnBkJIeJQpDVTCUs1GaSYFWCOfNsyEQcrH1IgkpnpCgV/e+vnCl/WpY7u8MtStKgnbEEwXS9mZPRbQUe2VWYs3kzW+WfPfII+dHA85cZ7SH1+LPV9gbl+O9w8ypXXW/81Y+e9W6+ef16o/zzyueUZ+OBzNs9R33M1eInvg8lQy4tAOiq2YFXLY8LCKE0Y0ZtEqZfwrPrd2D73sMwTQnX1xgaHMcv73oKXU9tRSweg+tqjI7mcehQP3bu2Ivdu/bh8OEBHD4yiELRgSEFbEvCtiWIg8Cz6PjoPTKO7mf3Y+1zvRCCJlut9h4dx8BYHo6r4Hg+dh4aAYFxzoJpiIU8P7X01SipgG7EDCLlgZnwKyLich15uXTU8+RBUwCZJDUAUx3f5ZONpN0xnPDXTH6PmV7J+1YMnCZoaSHVwSxbiB782frC1Z6ybmmcZXxgZOD8Rd98pHB9yxV0sLJ5tuzZjX70r1xp9j3Yi/mlou8Kw4gL8pl9ENcvBBk2wBrlag1BBF9rVKdsmIaAIqAmk8DgeAEHBycwuz6NWbVprF+/G9nxPBY0VqNYcILMnwjGf8VtC45tlnfTQmuNoZyPHQcOY2jcwUQ+mLbk+grJmAnblJACGMsHC4lsU0LpQCQUkpAruKhOxeF7LnRiGhLzV0K7DMsWHLckSiXtEow94Y18jDHGDB8x00Axf8zogopUEdch6AZ/sLsbAk3kR5nC35dRU2DU165MPFpw3MsmBtU9tdPElQ211iM/eso5m4j08fTjrrugiIjjFnKCUKBwe5X2faBuIZCaBmg/mIAkgkgvGbOQdzzsHxjHnsOjGBrPIxUzYctwhC4BDTUp7NpzBL1HRmDHLEgpEbcN2JYMuPOEiz19E+jZPohHNh7F2uePYsu+EfSPFOD5CqYkxC0DMdOY7ILJF92wr5ArRiAE/Y4AwL4LSk+HmayFQQpxA6q6BoKV/sklc2l3OMJAVyamQDSHGYAIaqabEQyNbw09tRA0JEALgMlVj4gM+vdt1B0s37c6cfDty403Dx3yP19TJxekMuadP9nE09twrPrR1hasPFM7MArQQWkAMVNoCR9Wuhb2vPNBqhRMHmWGq4EZtSkkYibiVnDA5R0PNUkby+fVYeGMKmhmOK6PVNzGtr2DGB7PY2i8gA07+/Hgun24+4k9WLflKHYdGMPgaBEFxwURELclkrYRLPgUQdYx2LfCQYd4WFlXDl7Lcx3jpgGlgzUW8VlnIRaXMODrmoxhTGT1YbaMG5mZtjRPEafusM2KgYWeozmTNg9NOuVj0lesNaMBAJatiXoK/2D0o5VZtDKLa1eanxsb9P6xpkEs8l31n0TElQIqEXEnIJqayDckPWiZYEuCbUkwNCCWvhYq7LbW4TQjAWAsG/Dfs+c1YGFjDYYmHBwazuPQcD5c+BMYZcKS6H5mH+55bBee2HgAew6NoOC4YXNBoHjETAMxU8I2BExTBOMTBEHi2IE2qZg59cGFbV6WIZGImXA9Hx4TYme8GgJg25QwBApeUbz74kba39mJY5IgZeoRM7ASigfPrcPRF0SEADTDVcyNZXXolf7ZGzhN0R7OvEMXG83n0Zc6N7orGmeazR2b3CtaiB4pR/sIIyEAgK86XUd8iohEzBLI5xzIRRfBXHQxvD1PwTcSYFZwPYXDwzlISThnfgOOjOTRP5qDr4PCoomCiwUzqhAzBAwhkLQMZAsekjFrcikQEWCEE03LHTGEoN6aKVBURFh0xAi2bNmmRDphI1soBdp4TGJGdRJSSqhSAap2MarOuACm73G6yhQlR41blny6PJDnuMyfvncn20lbvwbgh4mCZFQLkQp30jAAlBTmANhdoYBw5KFfZpxsTRkR8bJwiyob5me0p31TyutP5NGZWbzuTPNZ7alfpTNCJC1SMQswhUT8sg8B0gwLjhQMQ2BWXQoNmThKno/DIzmAggSMKQVKno+9R8eCMQOakU7aiNkGpAQMSTBCCdAQgeZtGQTbCFqqYqZEzBQwZOCpfaUDShJa09z6FBbNqAr+nJ5B3Axuinw+j/iqa2HHbZhCcToBZlBvdifc4AZ6YZ1zUjszBfizAvzVkFdXPIa4YzPXMmgBEW0Pacor3l5OC4M+ZjDjCYy1DaCW5bTbzfITBuk33tzDZuCdp26CtrYg82iQ/Bs3rwfiMUFJS2o4RdjzzkHi0hsgiuOwLQtKKTTWpjCzLg1f8eQMjPIIMCkITslHvuhCyKCrZHI/CwX11LYhYZsSlhl4cSkJhggylKYMvihcoZwtuKFcGBRkx0wDtmkE3luYKI4MQCx9HWpXXgUUS6hOGEjGQQDf3tREflcX5PE3OjNLMxEbf9Uc42uvmmN2lzOv4YElAKak4a9IVgmpmHuAU6Mb/LQw6JYWUt0DSN67k+0T/XxNNwQzk2HSBtOiaXPMwnQAaOVjl7p3MMvXLqU+Zm5NpYVI2kKnEgZEyUHqsvdDrngbODeMCSeYieH5enKRTzlAIwpSzQBQ8oNpoSocE8bMsGXQ2GqFhispWL1sEEGKwLjLVEQQwTIlciU/aPciAx4LlDRQUoCvgMJIPwqN52Nuy+dgQyFpk65JCZGb0KM2y1tCz6pPcHqpS+bSSE8fJ07c5UOcLeKd+SLgarn+GGoWceiXl26sB4zCkWy81jIbAOw7Ufc3EfGDO/39dlzShJuoBnDoZLLf64Cbf73Lv7AqY/yF50N5Psui66Lura1w4nEMPf5j5EU9kvEYbAE01qVxZCQbdoZzua0QhhTlybowpYArCEIgCPjCxZ4EUXEzTI1AlxQYvWaGKyUGxvNIy3EIBB5ea42CNpBecQ3OeOunYFsJJKSPupShY0lhFCbUjavm05FjYoXj0NXVZQzkdymiJVx5PQHoBzZycpT85vExtbVhVO4OeXUUFL7cICLevJlp1fL0UBdj9MVGGWhgIh4HFyb8WQBvWXaCzU/NgCYAPcmBvx7KT78klZCLaxWrgZwvmX3IN30G+fRcHH3gPzBPMMx4Eo01CSilcHSsAGaGIQTScRupWDBtnwTBVypUJ4I0OtHU2NtyYMgI+geD2s6gTNWUgCEUZCwOcdF74EGAs0eQaJiD1PzVqJu/DBb7sMjH9Izh11RJY2JMPVM7X34r7PA+qRE2NTX5AI5JlHQCooVI3breb5k226gfPOL9S1OT4bd2sQG8spMqp42HBuD19GKhOqBev64kbwUwAWYK24qmxoMpvaPoSsp5uBSgB7Z0d50wkGxtZbGqfVbhif3+/5Vx/JtTIlGbMDBWVPAKedRc8uewFl6Iwl2fQa3bD0/GMa0qiYRtoeT5sAyBuBVMKdVagRXB8RRMEUw5FSLgepN9gJNSHE1W6lHQYh5oz14RxuI1mHnVBwEfUBqwDcACQG4BibiBaRnppxLS8Ep6TMJ/z3Iy3DAzOtk4XF6iebLZf+HjeO0BjveNqX8cGVRjPswfBcL1qdENfspz6LY2EBGxkm7atPCfZHrLgGCY46TXbQ4+jPqMuXFk0B/0NP35vTvZxpo1Gifgj+3tpHuYzUvmyX9nR/2fGdXk1SdJNSQDzVgUs6ifsxipd3wZR7wEnIlhKEik4jamVSWQSViTowU8RSi4PiRoMhFDFMp14WDGqRVdUwmTim9BsApGLLgaOjcOw82BijnE4WBurcWzqoVfU2UYrHUun9PvePWC2PZyVnBqnR3x2gMc5xcJ67q7IYlI7+v3P90wUy7SHj77nhU00MEsX8n1G6ebQQMAJJOdSktJpvm60IiP8bodHSxXzaICEzpnzZbzc3nvve1E+ub16094Sq0i8oiAi+cZ/wqPe2fWSzktRWpRg4nZdTGgmEOsbj5Sf/Zt5GuWws8OglQJrtIo+cEYXbBGITuG/uExJMPaallusRJTxkxhomSSR1cMPheCgoKjmUsAEojbBupTJhY0xDCnxtSZmKBMtWEoV6/1iuLyK880Hy7vG2xtZdHSQmrdPp7x9IHS8kvmUvFkdKyDWTY1kX/rOvfiZI1sHTisHr92hfw2M4sWOnVmdZz65aNhHBUbNzeMjeperfUNodqhuUKWK6d9hau+OT6sHDMmvvijp52lH1y1yru5p8c8yfGLdYe4zjLoEa+oh1JxEklTq8YqiVm1cdh+EQ2N8zD7L/8LoukTGDGmYWwih/HRYYyPjmK86ILPuwa1b/g4tO9CGEEtdWUZKmiqabxirEzQlBveFEY8hcTMpUgYjFRMYHraQHUMnIhLoYmdbFb90/P3ijVrltCGri42trSBW1pItbeTXn/Iu1IY+lvSsO5d18urAnXn2HqWckLlliey02pqxE8E6/Gc77+PiFRbqHicQvZw6qOri42mJvKfPqi+Ut8oPnnooP+2yxeYt5f3rxzzwbWQ+sl6/1MNs+S/jg2pbUKVXv+O85KHurrY6F4DfXyPXLlC76n9fLURx91KAxM5pTSTLPqM/nEXBV/AN23ks1k4R3eCxo/CJwmunouapWfDe64Loz//BFLVtbAET7ZqVdZjIFztVi46YmZ4CvBKBai6RZh3w/eRjklkYoTqmNCmRSQEDucd1fLGxdbayusAAI/v895EQvzT9EZx8diA+mso+QB8DK1aROMvMOYWUq0/4Nhll+v7rYS44vBR/zXXnm92vZhCEhn0yxsYCiLSj+0tnVddbfVkc/q50hxx0SDAzQRNZQ/DTB2dEM3N0D/f6P9g+izjvcMDeo+v9YeuPdf8dfmYXrMGIqx14PIcjxYidcfz3ptTSXFjJi3OL4ZGnSsxjmY1JgoeXE1gaUOG6yZUqQTfNOF0fRPG+v+GkaoBtJo8GmnKNZffx+SXZsBnAS83CvOyD2LeVR9CUhUxPWOxlKQNE/CK6jVXLrUe7elhc+VKKCLSNz/EVWcv1TfX14p3TYzhUMlX/2YI+eNL5tLIyRxBRwdbNSv1vfG0uHK833/n1eeYvyy/51PwxD49UDbqx/d4P52z0Lj2wF71kcsWGd+8uYfND64i73gqAQCdG/2vpaqNvyUAftH/jkHqpqvOiu043oOVg0oi4o61HK9p8L+ZqTKuLxWU7ymSJR+Ucxk5R8FxFQpuMMeDBCEPE/mffBCJ0R0QVjzkEWHTQMV8mskJ05qhORhq4ysGGTZmvO+/kJ42GympUJ+SXlW1NHPj+ttrFskPh8bsA6DtQ0iOOvqeVI24bGhAtc725b8uWUKlMs2oPH3K/773OZ6dqNF3kMDy4VH9jrefY97d2sVGe9MrX6I77Q0aAK8/gIVmQq+XAm4uK9ZcNJ+2Vh7FlUZNRPyr57yrpEFfqJkmL8iNA56rHrUFbsuk5aMJgR0rGilfGTiVvdZ9273/rK83PlLKaaUYXCixVCDyFeD4DNYKbFvo39qD0Y5PwDCsyaBvchpS6KEnp5yGGrTvK7hKwM2NoO6K6zDnrX8HLhQxvcr062oMw3PUaMKUZ972HQyhLei+JiL9m13qx9MbxbtHjuBtly+m28teeM2aoOa78v0TEfcc4asV65+UFA4e7ff/tGWV/fzx1+pUw2lTPkpEurMTYtU82pOf4E8mM6LBsHXnI1tzjUE9AxuVqkeoz4q3n2fe9+zAYxcODfjXOK7+uSQstmLya2CsL/g4uLZXdfT08dxytN/KLJhZXHWm+dGxEf0jMoVMpISRjEuKSa1MqZUlNBuSwEqh8Nh3YVIwObTcziXC7pXj5bnyfkNfE7Rfgj1tDhrXvBeq5OlMQnJdlWEYAgeY9ZdXNNLAsmWgZZ2g4GRyL6ubLt596JD+wuWL6faeHjaZmZqayK805tZQm97Q53/KMvQviPH133xPrGhZZT9fVjpOcZHg9ELZw6zdp74+f774m8NH9IZxR7ztyoXU28VsrMGx3ur4wKdj82arIblsJmlvjmWaS6TEUgl8Y+VMHAryHscmKu7b4V5GJN8TN3FNMiXqHQ+YyDLyknDk3u9ipPt7sJI1AKtwtBdVSHNlmhHKdJrheD40JHRxFLPe9UXUXHA1Jw3Q7GoArr6xVBLfUIsxGryP8jY50vdvVw/E4zg3XxLzcxvhNzdDn0iiK3vnpw+Ulrs+e5cuDCgWv8S0qcig/3DUoyzt0tMH9Q8aGsV1/f36kO+J5ssW0FMnPIaZqQMQ6PzdWvMr0+yP9+Znarbf6bn6KkqZF/Q+cnfDodu+BMNOUlm5oHAXeHm8l67YoqV1MHfDYwE/P4y61W/neS2tDF+LOfXiuSTUv6ycbfys8v8M/45Hd3K9I1Vf0eHvv3WZ+aHfhTZ0MMtmnNj4T0WcdgX+IZUAAL5wrnzPk/v8HfG0/IIy8eQj+9SNzrj4ctOKgBdPeiUibgnW/k4OJFzWCapIzpzwAy8nbNAMXEp0GMB/APiP//py27dzu57+kDBjCoCcnH5HkzEgykOny8btegoKEio3gtSSS3jeOz7tJ2IwVUF98rKxbd+g5cvdcpxQ/v+7u7slAL/oqT+pa5BmX79/328z+L3yfZ6KSsYflYc+UeD32D5vjZDiprrp4ryho/oQIL54OIuOluU08mK1Db8T1WltNQbb2nj3Dde803Czt2oIYkBQKMFVWnSl3qyUhqs0lBbwsiPILL1QL3zvV1A3PSOyw+7nrz3f/lz4fo7R1MsnUfd+WMWS3mJKTui8POMNKyhfWcfyxwZxur6xcuDXwSwvW2B29z0lVg8eVX9BJMYTGXx7dg0OrzvI/8r/Sx97U3u7amhrI+E7/yRNS2pmZh3UQpe9MId9iVpr+OGewZICPNeHlx/lmtV/opb99c0insyI4nDp0396vv25MAglOs6Tfnc9DCLSR0b8G6tniIV5R3/1DSso39HB8o/VmE9rD328llzBjemRvXxZKoEWr6QX1SbFu/rqUGii/3l0Hwpw/I3WD6dGd27fIwXX+YohiORkBAiGCldbuIqDdcjKh1vIgmJVas5b/kae8YZ3wMliG0rO37ZcEH/ohNM9menm9TA+uIq8W9eVmtPTrI5i1t9ZrY0L1t6GYlsb+IUVdpFBn64URBzv6dYe4HhmAmr5cnL/f16/tbVVtLe3639815UdccHNhZLLpiGCPZoMMEhqZvi+D99z4ToOx9JV3Lj6jWLhW/6GrFSm4BW8T3iDO29taVqeO1GmrpzkISL+0TrvbdU14mcaUCMT4jXXr6KnXonjbSODfvktu5z+Bv2OAVErs2gL0+En8dL4P9dcWatJ/acp9NsNQXZ5zVs+NwFfaYhYEunG+Vh88esw/6I3w66v0wahwxuf+PqqBVVPHX+iMDN1AiIcAKMB0C82uH9np8wvu0r7+Zxufs8q8/byc8qe+Z79mG6UStVvPDO2/aX2N0YG/UeOsjd+scfc+L4/WeoW8xcSxMJUprq27rym6+rnLKjKNJ6hkjMX6GRKPgHC97ID2QMXL8o8DgCtXWy0hXJiWYWo9Lh3buULPF99pWq6bBodVL0lh6//81XHFhGVJbvf7FIPeopve+OZxrdP9exfhJcJD+7gs365kaeFPvlkzoBaXxBsE0aZFxxlPvcA8/KNA7zkClxhVNAhwXziiZ4P7eGq+3Z4V9+5Td3z0AHme/Yy/2yT98MfrMvNAAIdufzYnh42AeCOze6nH9zpHenY3J8qD1iMPr0Ix8h/92/m2ru3eOP37FYHfvk8nwcwtfLJx8q2traK1iuuMFqvuMJoBuRJXlseb8jMTJuZrSd73Uuf6FVru3ar/BNHme/e7k/cs927+WfPuq+q5NTl59wcGvNdz3tveOgA823Pe2+pfEyECBXGyaJjM1u3Pe//6nnFfPdW9e3y8f678G8+9ote7AZ65gCvXntA/ax7t//p+7bxG27bwNXHvRYd76F/tpHf8XAf853bvC8d/7MIEV5gZB1rOf6bvf577t5cWlE29N/n79FxAo8OAB+4mc37dnlfffAg8y+2qH+Z8swR1YjwCrqJOphlVxcboSHT8T/vYTbX9vrNaw+pLb/uVdvv3OJdVfbg0RWM8FsZGTPLP/hKhtCYN/VyzWN7va8+ddD/wPG8OkKEU+7m6uJjOXxkzJEOfToYdtCeCOg/5hqOCBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIgQIUKECBEiRIjw+8L/A4l5AwC0DjCcAAAAAElFTkSuQmCC";

const BorrowlyOrb = ({ prefs, onOpen, listening, thinking, answered, orbSuccess, orbError, activeTab }) => {
  const preset   = ORB_COLORS.find(c=>c.id===prefs.colorId) || ORB_COLORS[0];
  const bottomOffset = activeTab==="chat" ? 148 : 88;
  const isActive = listening||thinking||answered||orbSuccess||orbError;
  const btnSize  = {"sm":90,"md":130,"lg":130}[prefs.size||"md"] || 130;
  const glowMult = {"subtle":0.4,"normal":1,"vivid":1.8}[prefs.glow||"normal"] || 1;
  const glowPx   = Math.round(btnSize * 0.18 * glowMult);
  const anim     = listening ? "orbListenGrow 0.9s ease-in-out infinite alternate" : "orbFloat 3.8s ease-in-out infinite";
  return (
    <button onClick={onOpen} aria-label="Open Borrowly Assistant"
      style={{ position:"fixed",bottom:bottomOffset,right:16,
               width:btnSize,height:btnSize,
               background:"none",border:"none",
               cursor:"pointer",zIndex:150,padding:0,
               display:"flex",alignItems:"center",justifyContent:"center",
               transition:"bottom 0.3s ease",
               filter:"drop-shadow(0 0 "+glowPx+"px "+preset.color+"88) drop-shadow(0 2px 12px rgba(0,0,0,0.25))",
               animation:anim }}>
      <img src={OTTER_IMG} alt="Borrowly"
        style={{ width:"100%",height:"100%",objectFit:"contain",
                 transform:isActive?"scale(1.08)":"scale(1)",
                 transition:"transform 0.2s ease" }}/>
      {listening&&(
        <div style={{ position:"absolute",inset:-6,borderRadius:"50%",
          border:"2.5px solid "+preset.color,opacity:0.7,
          animation:"micRipple 1.1s ease-out infinite",
          pointerEvents:"none" }}/>
      )}
    </button>
  );
};

const CustomizePage = ({prefs,onPrefsUpdate}) => {
  const preset=ORB_COLORS.find(c=>c.id===prefs.colorId)||ORB_COLORS[0];
  const isLight=prefs.themeMode==="light";
  const bgList=isLight?LIGHT_BG_THEMES:BG_THEMES;
  const MODE_OPTS=[{id:"dark",label:"Dark Mode",icon:"\uD83C\uDF19",desc:"Easy on the eyes"},{id:"light",label:"Light Mode",icon:"\u2600\uFE0F",desc:"Bright and airy"}];
  return(
    <div style={{paddingBottom:110}}>
      <div style={{padding:"52px 20px 22px",background:"linear-gradient(180deg,"+preset.color+"09 0%,transparent 100%)"}}>
        <p style={{margin:"0 0 3px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em"}}>PERSONALIZE</p>
        <h1 style={{margin:0,fontSize:26,fontWeight:800,color:C.textPrimary}}>Style</h1>
        <p style={{margin:"5px 0 0",fontSize:13,color:C.textSecondary}}>Customize your Borrowly experience</p>
      </div>
      <div style={{padding:"0 20px"}}>
        <p style={{margin:"0 0 12px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>APPEARANCE</p>
        <div style={{display:"flex",gap:10,marginBottom:28}}>
          {MODE_OPTS.map(m=>{const active=(prefs.themeMode||"dark")===m.id;return(
            <button key={m.id} onClick={()=>onPrefsUpdate({...prefs,themeMode:m.id,bgId:m.id==="light"?"pearl":"dark"})}
              style={{flex:1,padding:"14px 12px",borderRadius:16,cursor:"pointer",
                background:active?preset.color+"18":C.card,border:"1.5px solid "+(active?preset.color:C.cardBorder),
                display:"flex",flexDirection:"column",alignItems:"center",gap:5,transition:"all 0.18s"}}>
              <span style={{fontSize:24}}>{m.icon}</span>
              <span style={{fontSize:13,fontWeight:active?700:600,color:active?preset.color:C.textPrimary}}>{m.label}</span>
              <span style={{fontSize:11,color:C.textSecondary,textAlign:"center"}}>{m.desc}</span>
            </button>
          );})}
        </div>
        <p style={{margin:"0 0 12px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>ACCENT COLOR</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:28}}>
          {ORB_COLORS.map(c=>{const active=prefs.colorId===c.id;return(
            <button key={c.id} onClick={()=>onPrefsUpdate({...prefs,colorId:c.id})}
              style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,background:"none",border:"none",cursor:"pointer",padding:"4px"}}>
              <div style={{width:46,height:46,borderRadius:"50%",background:c.color,border:"3px solid "+(active?"#fff":"transparent"),boxShadow:active?"0 0 0 3px "+c.color+"44, 0 0 20px "+c.color+"66":"none",transition:"all 0.18s"}}/>
              <span style={{fontSize:11,fontWeight:active?700:400,color:active?c.color:C.textMuted}}>{c.label}</span>
            </button>);})}
        </div>
        <p style={{margin:"0 0 12px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>BACKGROUND</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:28}}>
          {bgList.map(t=>{const active=(prefs.bgId||"dark")===t.id;return(
            <button key={t.id} onClick={()=>onPrefsUpdate({...prefs,bgId:t.id})}
              style={{display:"flex",flexDirection:"column",alignItems:"center",gap:7,background:"none",border:"none",cursor:"pointer",padding:0}}>
              <div style={{width:"100%",aspectRatio:"1",borderRadius:16,background:"linear-gradient(145deg,"+t.surface+","+t.bg+")",border:"2.5px solid "+(active?"#fff":C.cardBorder),boxShadow:active?"0 0 0 2.5px "+preset.color+", 0 0 18px "+preset.color+"44":"none",transition:"all 0.18s",position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",bottom:6,right:6,width:8,height:8,borderRadius:"50%",background:active?preset.color:"rgba(128,128,128,0.25)"}}/>
              </div>
              <span style={{fontSize:10,fontWeight:active?700:400,color:active?C.textPrimary:C.textMuted,textAlign:"center",lineHeight:1.3}}>{t.label}</span>
            </button>);})}
        </div>
        <p style={{margin:"0 0 12px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em"}}>CUSTOM COLOR</p>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:28,background:C.card,border:"1px solid "+C.cardBorder,borderRadius:16,padding:"14px 16px"}}>
          <div style={{position:"relative",flexShrink:0}}>
            <div style={{width:46,height:46,borderRadius:12,background:prefs.customBg||"#0B0E15",border:"2.5px solid "+(prefs.bgId==="custom"?"#fff":C.cardBorder),boxShadow:prefs.bgId==="custom"?"0 0 0 2.5px "+preset.color:"none",transition:"all 0.18s"}}/>
            <input type="color" value={prefs.customBg||"#0B0E15"} onChange={e=>onPrefsUpdate({...prefs,customBg:e.target.value,bgId:"custom"})} style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:"100%",height:"100%",border:"none",padding:0}}/>
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:600,color:C.textPrimary}}>Pick any color</div>
            <div style={{fontSize:12,color:C.textSecondary,marginTop:2}}>{prefs.bgId==="custom"?"Custom \u2022 "+(prefs.customBg||"#0B0E15"):"Tap to open color picker"}</div>
          </div>
          {prefs.bgId==="custom"&&(<button onClick={()=>onPrefsUpdate({...prefs,bgId:isLight?"pearl":"dark"})} style={{background:"none",border:"1px solid "+C.cardBorder,color:C.textMuted,fontSize:12,cursor:"pointer",padding:"5px 10px",borderRadius:8,flexShrink:0}}>Reset</button>)}
        </div>
      </div>
    </div>
  );
};

const BG_THEMES = [
  { id:"dark",    label:"Midnight",  bg:"#0B0E15", surface:"#131720", card:"#181D2A" },
  { id:"deep",    label:"Deep Blue", bg:"#060C1A", surface:"#0D1528", card:"#122038" },
  { id:"slate",   label:"Slate",     bg:"#0D1117", surface:"#161B22", card:"#1C2431" },
  { id:"navy",    label:"Navy",      bg:"#050B18", surface:"#0A1428", card:"#0F1E3C" },
  { id:"purple",  label:"Nebula",    bg:"#0E0B1A", surface:"#17132A", card:"#201A38" },
  { id:"forest",  label:"Forest",    bg:"#080F0A", surface:"#0F1A10", card:"#162419" },
  { id:"crimson", label:"Crimson",   bg:"#130808", surface:"#1E1010", card:"#2A1414" },
  { id:"gold",    label:"Dusk",      bg:"#120D05", surface:"#1E1608", card:"#2B1F0A" },
];

const LIGHT_BG_THEMES = [
  { id:"pearl",  label:"Pearl",  bg:"#F0F4FF", surface:"#FFFFFF", card:"#FFFFFF" },
  { id:"white",  label:"White",  bg:"#FFFFFF", surface:"#F8FAFF", card:"#FFFFFF" },
  { id:"sky",    label:"Sky",    bg:"#E0EEFF", surface:"#F0F6FF", card:"#FFFFFF" },
  { id:"mist",   label:"Mist",   bg:"#F5F5F7", surface:"#FFFFFF", card:"#FFFFFF" },
  { id:"sand",   label:"Sand",   bg:"#FFF8F0", surface:"#FFFFFF", card:"#FFFFFF" },
  { id:"mint",   label:"Mint",   bg:"#EFFFF8", surface:"#FFFFFF", card:"#FFFFFF" },
  { id:"blush",  label:"Blush",  bg:"#FFF0F5", surface:"#FFFFFF", card:"#FFFFFF" },
  { id:"cloud",  label:"Cloud",  bg:"#EFF0FF", surface:"#FFFFFF", card:"#FFFFFF" },
];

const getBgTheme = (bgId, customBg, themeMode) => {
  if (bgId === "custom" && customBg) return { id:"custom", label:"Custom", bg:customBg, surface:customBg, card:customBg };
  if (themeMode === "light") return LIGHT_BG_THEMES.find(t => t.id === (bgId||"pearl")) || LIGHT_BG_THEMES[0];
  return BG_THEMES.find(t => t.id === (bgId||"dark")) || BG_THEMES[0];
};

const OrbSettings = ({ prefs, onUpdate, onClose }) => {
  const preset = ORB_COLORS.find(c=>c.id===prefs.colorId) || ORB_COLORS[0];
  return (
    <div style={{ padding:"0 20px 28px",animation:"fadeSlide 0.2s ease" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18 }}>
        <h3 style={{ margin:0,fontSize:17,fontWeight:800,color:C.textPrimary }}>Customize Assistant</h3>
        <button onClick={onClose} style={{ background:"none",border:"none",color:C.textSecondary,fontSize:20,cursor:"pointer",padding:"4px 8px" }}>Done</button>
      </div>
      <div style={{ display:"flex",justifyContent:"center",marginBottom:18 }}>
        <OrbDisplay state="idle" color={preset.color} size={64} />
      </div>
      <p style={{ margin:"0 0 10px",fontSize:12,fontWeight:700,color:C.textMuted,letterSpacing:"0.06em" }}>ORB COLOR</p>
      <div style={{ display:"flex",gap:8,flexWrap:"wrap",marginBottom:16 }}>
        {ORB_COLORS.map(c=>(
          <button key={c.id} onClick={()=>onUpdate({...prefs,colorId:c.id})} title={c.label} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:4,background:"none",border:"none",cursor:"pointer",padding:"4px" }}>
            <div style={{ width:36,height:36,borderRadius:"50%",background:c.color,border:"3px solid "+(prefs.colorId===c.id?"#fff":"transparent"),boxShadow:prefs.colorId===c.id?"0 0 14px "+c.glow:"none",transition:"all 0.15s" }}/>
            <span style={{ fontSize:9,fontWeight:600,color:prefs.colorId===c.id?c.color:C.textMuted }}>{c.label}</span>
          </button>
        ))}
      </div>
      <div style={{ padding:"12px 14px",background:C.card,border:"1px solid "+C.cardBorder,borderRadius:12 }}>
        <div style={{ fontSize:13,fontWeight:700,color:C.accent,marginBottom:4 }}>{"\u2726"} Borrowly Default Voice</div>
        <p style={{ margin:0,fontSize:12,color:C.textSecondary,lineHeight:1.5 }}>Uses the best voice available on your device.</p>
      </div>
    </div>
  );
};

// ─── ASSISTANT SHEET ──────────────────────────────────────────────────────────
const AssistantSheet = ({ open, onClose, prefs, onPrefsUpdate, messages, onUserMessage, listening, thinking, answered, orbSuccess, orbError, onVoiceStart, onVoiceStop, currentUser }) => {
  const [input, setInput] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const listRef  = useRef(null);
  const inputRef = useRef(null);
  const preset   = ORB_COLORS.find(c=>c.id===prefs.colorId) || ORB_COLORS[0];
  const orbState = orbError?"error":orbSuccess?"success":thinking?"thinking":listening?"listening":answered?"speaking":"idle";
  const stateLabel = { idle:"Ready", listening:"Listening\u2026", thinking:"Thinking\u2026", speaking:"Speaking\u2026", success:"Done!", error:"Hmm\u2026" }[orbState] || "Ready";

  const scrollBottom = () => { if(listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; };
  if (messages.length > 0) setTimeout(scrollBottom, 40);

  const handleSend = text => {
    const t = (text||input).trim(); if (!t) return;
    onUserMessage(t); setInput("");
    setTimeout(()=>inputRef.current?.focus(), 50);
  };

  const CHIPS = [
    { label:"What's out?",     prompt:"What items are currently borrowed out?" },
    { label:"What's overdue?", prompt:"Are there any overdue items?" },
    { label:"Find something",  prompt:"Search:" },
    { label:"Return an item",  prompt:"I want to return an item" },
    { label:"Borrow something",prompt:"I want to borrow something" },
  ];

  if (!open) return null;

  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,zIndex:500,background:"rgba(0,0,0,0.82)",backdropFilter:"blur(12px)",display:"flex",alignItems:"flex-end",justifyContent:"center" }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:"100%",maxWidth:480,background:"linear-gradient(180deg,#0D1220 0%,#0B0E15 100%)",borderRadius:"28px 28px 0 0",border:"1px solid rgba(255,255,255,0.1)",borderBottom:"none",maxHeight:"88vh",display:"flex",flexDirection:"column",animation:"sheetUp 0.35s cubic-bezier(.32,1.1,.48,1)",overflow:"hidden" }}>
        <div style={{ flexShrink:0,padding:"12px 18px 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <button onClick={()=>setShowSettings(s=>!s)} style={{ width:34,height:34,borderRadius:"50%",background:showSettings?preset.color+"22":C.card,border:"1px solid "+(showSettings?preset.color:C.cardBorder),color:showSettings?preset.color:C.textSecondary,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u2699"}</button>
          <div style={{ width:36,height:4,borderRadius:2,background:"rgba(255,255,255,0.12)" }} />
          <button onClick={onClose} style={{ width:34,height:34,borderRadius:"50%",background:C.card,border:"1px solid "+C.cardBorder,color:C.textSecondary,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u00d7"}</button>
        </div>
        <div style={{ flexShrink:0,padding:"16px 18px 12px",display:"flex",alignItems:"center",gap:14,borderBottom:"1px solid "+C.cardBorder }}>
          <div style={{ width:56,height:56,flexShrink:0,
            filter:"drop-shadow(0 0 10px "+preset.color+"88)",
            animation:orbState==="listening"?"orbListenGrow 0.9s ease-in-out infinite alternate":"orbFloat 3.8s ease-in-out infinite" }}>
            <img src={OTTER_IMG} alt="Borrowly" style={{ width:"100%",height:"100%",objectFit:"contain" }}/>
          </div>
          <div>
            <div style={{ fontSize:16,fontWeight:800,color:C.textPrimary }}>Borrowly</div>
            <div style={{ fontSize:12,color:orbState==="idle"?C.textMuted:preset.color }}>{stateLabel}</div>
          </div>
        </div>
        {showSettings && (
          <div style={{ flexShrink:0,overflowY:"auto",borderBottom:"1px solid "+C.cardBorder }}>
            <OrbSettings prefs={prefs} onUpdate={onPrefsUpdate} onClose={()=>setShowSettings(false)} />
          </div>
        )}
        {!showSettings && (
          <div ref={listRef} style={{ flex:1,overflowY:"auto",padding:"16px 16px 12px",display:"flex",flexDirection:"column",gap:10 }}>
            {messages.length===0 && (
              <div style={{ textAlign:"center",padding:"24px 0 8px" }}>
                <div style={{ width:70,height:70,margin:"0 auto 10px",filter:"drop-shadow(0 0 12px "+preset.color+"66)",animation:"orbFloat 3.8s ease-in-out infinite" }}><img src={OTTER_IMG} alt="Borrowly" style={{ width:"100%",height:"100%",objectFit:"contain" }}/></div>
                <p style={{ fontSize:14,fontWeight:700,color:C.textPrimary,marginBottom:4 }}>Hey {currentUser?.name}!</p>
                <p style={{ fontSize:13,color:C.textSecondary }}>Ask me anything about your household items.</p>
              </div>
            )}
            {messages.map((m,i)=>(
              <div key={i} style={{ display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",alignItems:"flex-end",gap:8 }}>
                {m.role==="assistant"&&<div style={{ width:28,height:28,flexShrink:0,filter:"drop-shadow(0 0 6px "+preset.color+"88)" }}><img src={OTTER_IMG} alt="" style={{ width:"100%",height:"100%",objectFit:"contain" }}/></div>}
                <div style={{ maxWidth:"78%",background:m.role==="user"?C.accent:C.card,border:m.role==="user"?"none":"1px solid "+C.cardBorder,borderRadius:m.role==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px",padding:"10px 14px",boxShadow:m.role==="user"?"0 2px 10px rgba(79,158,255,0.3)":"0 2px 8px rgba(0,0,0,0.15)" }}>
                  <p style={{ margin:0,fontSize:14,color:m.role==="user"?"#fff":C.textPrimary,lineHeight:1.5 }}>{m.text}</p>
                  {m.actionResult&&<div style={{ marginTop:10,background:C.surface,borderRadius:10,padding:"10px 12px",border:"1px solid "+C.cardBorder }}><p style={{ margin:0,fontSize:12,color:C.textSecondary }}>{m.actionResult}</p></div>}
                  {m.searchResults&&m.searchResults.length>0&&(
                    <div style={{ marginTop:10,display:"flex",flexDirection:"column",gap:6 }}>
                      {m.searchResults.slice(0,4).map(item=>(
                        <div key={item.id} style={{ display:"flex",alignItems:"center",gap:8,background:C.surface,borderRadius:10,padding:"8px 10px" }}>
                          <span style={{ fontSize:18 }}>{item.emoji}</span>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:13,fontWeight:600,color:C.textPrimary }}>{item.name}</div>
                            <div style={{ fontSize:11,color:item.status==="borrowed"?C.warning:C.success }}>{item.status==="borrowed"?"Out with "+(item.borrowedByName||"?"):"Available"}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <div style={{ display:"flex",alignItems:"flex-end",gap:8 }}>
                <div style={{ width:26,height:26,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,"+preset.color+"CC,"+preset.color+"55)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,boxShadow:"0 0 8px "+preset.glow }}>{"\u2726"}</div>
                <div style={{ background:C.card,border:"1px solid "+C.cardBorder,borderRadius:"18px 18px 18px 4px",padding:"12px 16px",display:"flex",gap:5,alignItems:"center" }}>
                  {[0,1,2].map(i=><div key={i} style={{ width:5,height:5,borderRadius:"50%",background:C.textMuted,animation:"orbDot 1.1s ease-in-out "+i*0.18+"s infinite" }}/>)}
                </div>
              </div>
            )}
          </div>
        )}
        {!showSettings&&!thinking&&messages.length<3&&(
          <div style={{ flexShrink:0,padding:"0 14px 10px",display:"flex",gap:7,overflowX:"auto" }}>
            {CHIPS.map(qa=>(
              <button key={qa.label} onClick={()=>handleSend(qa.prompt)} style={{ flexShrink:0,background:C.card,border:"1px solid "+C.cardBorder,borderRadius:20,padding:"6px 14px",fontSize:12,fontWeight:600,color:C.textSecondary,cursor:"pointer",whiteSpace:"nowrap" }}>{qa.label}</button>
            ))}
          </div>
        )}
        {!showSettings&&(
          <div style={{ flexShrink:0,padding:"10px 14px 28px",borderTop:"1px solid "+C.cardBorder,display:"flex",alignItems:"flex-end",gap:10 }}>
            <button onMouseDown={onVoiceStart} onMouseUp={onVoiceStop} onTouchStart={onVoiceStart} onTouchEnd={onVoiceStop} style={{ width:40,height:40,borderRadius:"50%",flexShrink:0,background:listening?preset.color+"22":C.card,border:"1.5px solid "+(listening?preset.color:C.cardBorder),color:listening?preset.color:C.textMuted,fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\ud83c\udf99"}</button>
            <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();handleSend();}}} placeholder="Ask anything\u2026" style={{ flex:1,background:C.card,border:"1.5px solid "+(input?preset.color:C.cardBorder),borderRadius:20,padding:"10px 16px",color:C.textPrimary,fontSize:14,outline:"none" }} />
            <button onClick={()=>handleSend()} disabled={!input.trim()&&!listening} style={{ width:40,height:40,borderRadius:"50%",flexShrink:0,background:input.trim()?preset.color:C.card,border:"1.5px solid "+(input.trim()?preset.color:C.cardBorder),color:input.trim()?"#fff":C.textMuted,fontSize:16,cursor:input.trim()?"pointer":"default",display:"flex",alignItems:"center",justifyContent:"center" }}>{"\u27a4"}</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── VOICE + AI ──────────────────────────────────────────────────────────────────

const INWORLD_API_KEY = "ZWFBX2pzcEFkZGh3ZVBQa1B5NUdjYzBGcm8taFJUcUY6WTlCLWYzVFQtRWpqdE0zVFJ1Y24tZw==";

const stripForSpeech = text => {

  if (!text) return "";

  return text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27FF}]/gu, "")

             .replace(/[*_\u0060#~]/g, "").replace(/ +/g, " ").trim();

};

const speakInworld = (text) => new Promise(async (resolve) => {

  const cleaned = stripForSpeech(text); if(!cleaned){resolve();return;}

  try {

    const resp = await fetch("https://api.inworld.ai/tts/v1/voice",{

      method:"POST",

      headers:{"Content-Type":"application/json","Authorization":"Basic "+INWORLD_API_KEY},

      body:JSON.stringify({text:cleaned,voiceId:"Kelsey",modelId:"inworld-tts-2",audioConfig:{speakingRate:1},deliveryMode:"BALANCED",language:"AUTO"}),

    });

    if(!resp.ok) throw new Error("HTTP "+resp.status);

    const json = await resp.json();

    const b64  = json?.audioContent; if(!b64) throw new Error("No audio");

    const audio = new Audio("data:audio/mpeg;base64,"+b64);

    audio.onended = ()=>resolve();

    audio.onerror = ()=>speakBrowser(text).then(resolve);

    audio.play().catch(()=>speakBrowser(text).then(resolve));

  } catch(err){ console.warn("Inworld:",err.message); speakBrowser(text).then(resolve); }

});

const speakBrowser = (text) => new Promise(resolve => {

  if(!("speechSynthesis" in window)){resolve();return;}

  const cleaned = stripForSpeech(text); if(!cleaned){resolve();return;}

  const all=window.speechSynthesis.getVoices(); const en=all.filter(v=>v.lang.startsWith("en"));

  const best=en.find(v=>/enhanced|neural|premium|samantha|karen/i.test(v.name))||en[0]||null;

  const fire=()=>{ window.speechSynthesis.cancel(); setTimeout(()=>{

    const utt=new SpeechSynthesisUtterance(cleaned); utt.rate=0.92;utt.pitch=1;utt.volume=1;

    if(best)utt.voice=best; utt.onend=utt.onerror=()=>resolve(); window.speechSynthesis.speak(utt);

  },120); };

  if(window.speechSynthesis.getVoices().length) fire();

  else window.speechSynthesis.addEventListener("voiceschanged",fire,{once:true});

});

const speakNaturally = (text) => INWORLD_API_KEY ? speakInworld(text) : speakBrowser(text);



const DEFAULT_ORB_PREFS = { colorId:"blue", animId:"pulse", voiceId:"device-default", personalityId:"composed", size:"md", glow:"normal", bgId:"dark", themeMode:"dark", customBg:null };

// ─── AI CALL ──────────────────────────────────────────────────────────────────
// NOTE: System prompt built with array.join — NO nested template literals.
const answerLocally = (text, context) => {
  var t = (text || "").toLowerCase().trim();
  var { items, members, activeBorrows } = context;
  var all = [];
  Object.entries(items || {}).forEach(function(entry) {
    var ownerId = entry[0], itms = entry[1];
    var ownerName = ((members||[]).find(function(m){ return m.id===ownerId; })||{}).name||ownerId;
    (itms||[]).forEach(function(i) {
      var borrowerName = i.borrowedBy ? (((members||[]).find(function(m){ return m.id===i.borrowedBy; }))||{}).name||i.borrowedBy : null;
      all.push(Object.assign({}, i, { ownerId:ownerId, ownerName:ownerName, borrowerName:borrowerName }));
    });
  });
  function findItems(q) {
    var words = q.toLowerCase().split(/\s+/).filter(function(w){ return w.length > 2; });
    if (!words.length) return [];
    return all.filter(function(item){ var n=(item.name||"").toLowerCase(); return words.some(function(w){ return n.includes(w); }); });
  }
  if (/\b(where is|where'?s|who has|who borrowed|find|locate)\b/.test(t)) {
    var query = t.replace(/\b(where is|where'?s|who has|who borrowed|find|locate)\b/g,"").replace(/\b(the|my|a|an|his|her|their)\b/g,"").trim();
    var found = findItems(query);
    if (!found.length) return { message:"I couldn't find " + query + " in your household items. Try a different name?", action:"none" };
    var item = found[0];
    if (item.status==="borrowed" && item.borrowerName) return { message:item.borrowerName + " has " + item.ownerName + "'s " + item.name + "." + (item.dueDate?" Due back "+item.dueDate+".":""), action:"none" };
    return { message:item.name + " is in " + item.ownerName + "'s room and available.", action:"none" };
  }
  if (/\b(what does|what is|what'?s)\b.+\b(have|borrowed|borrowing)\b/.test(t)) {
    var mm = null; (members||[]).forEach(function(m){ if(t.includes((m.name||"").toLowerCase())) mm=m; });
    if (mm) {
      var bor = all.filter(function(i){ return i.borrowedBy===mm.id && i.status==="borrowed"; });
      if (!bor.length) return { message:mm.name + " isn't borrowing anything right now.", action:"none" };
      return { message:mm.name + " is currently borrowing " + bor.map(function(i){ return i.name; }).join(", ") + ".", action:"none" };
    }
  }
  if (/overdue/.test(t)) {
    var od = all.filter(function(i){ return i.overdue; });
    if (!od.length) return { message:"Nothing is overdue right now. All caught up!", action:"none" };
    if (od.length===1) return { message:od[0].name + " is overdue. " + (od[0].borrowerName||"Someone") + " still has it" + (od[0].dueDate?", due back "+od[0].dueDate:"") + ".", action:"none" };
    var pts = od.map(function(i){ return i.name + " with " + (i.borrowerName||"someone"); }); var lst=pts.pop();
    return { message:od.length + " items overdue: " + (pts.length?pts.join(", ")+" and ":"")+lst+".", action:"none" };
  }
  if (/\b(what'?s out|currently out|items out)\b/.test(t)) {
    var out = activeBorrows||[];
    if (!out.length) return { message:"Nothing borrowed right now. All items are home!", action:"none" };
    var ol = out.slice(0,4).map(function(i){ return i.name+" with "+(i.borrowerName||i.borrowedByName||"someone"); }).join(", ");
    return { message:out.length + " item" + (out.length===1?"":"s") + " out: " + ol + (out.length>4?" and more":"") + ".", action:"none" };
  }
  if (/\b(members|family|household)\b/.test(t)) {
    return { message:"Your household: " + (members||[]).map(function(m){ return m.name; }).join(", ") + ".", action:"none" };
  }
  return null;
};

const callAI = async (userText, context) => {
  const { items, members, currentUser, activeBorrows, history } = context;

  const allItems = Object.entries(items).flatMap(function([ownerId, itms]) {
    var ownerName = (members.find(function(m) { return m.id === ownerId; }) || {}).name || ownerId;
    return itms.map(function(i) {
      return {
        id:i.id, name:i.name, emoji:i.emoji||"\ud83d\udce6",
        ownerId:ownerId, ownerName:ownerName,
        status:i.status||"available",
        borrowedById:   i.borrowedBy||null,
        borrowedByName: i.borrowedBy ? ((members.find(function(m){ return m.id===i.borrowedBy; })||{}).name||i.borrowedBy) : null,
        dueDate:i.dueDate||null, overdue:!!i.overdue,
      };
    });
  });

  var memberLines = members.map(function(m) {
    return "- " + m.name + " | id:" + m.id + " | role:" + m.accountType;
  }).join("\n");

  var itemLines = allItems.map(function(i) {
    var line = "- " + i.name + " | id:" + i.id + " | owner:" + i.ownerName + "(" + i.ownerId + ") | status:" + i.status;
    if (i.borrowedByName) line += " | borrower:" + i.borrowedByName + "(" + i.borrowedById + ")";
    if (i.dueDate)        line += " | due:" + i.dueDate;
    if (i.overdue)        line += " | OVERDUE";
    return line;
  }).join("\n");

  var roomLines = members.map(function(m) {
    var its = allItems.filter(function(i){ return i.ownerId === m.id; });
    return m.name + "'s room: " + its.length + " item" + (its.length!==1?"s":"") + " (" + (its.map(function(i){ return i.name; }).join(", ")||"none") + ")";
  }).join("\n");

  var historyLines = (history||[]).slice(-10).map(function(h) {
    var borrower = ((members.find(function(m){ return m.id===h.borrowedBy; })||{}).name)||h.borrowedBy;
    var owner    = ((members.find(function(m){ return m.id===h.owner;      })||{}).name)||h.owner;
    return h.itemName + ": borrowed by " + borrower + " from " + owner + " on " + h.borrowDate + (h.returnDate ? ". Returned " + h.returnDate + "." : ". Not yet returned.");
  }).join("\n") || "No recent history.";

  var borrowLines = activeBorrows.map(function(i) {
    return "  - " + i.name + " (owner:" + (i.ownerName||"?") + ", borrower:" + (i.borrowedByName||"?") + ")";
  }).join("\n");

  var systemPrompt = [
    "You are Borrowly, a household item-borrowing assistant.",
    "Answer using ONLY the data below. Be concise and warm.",
    "",
    "CURRENT USER: " + currentUser.name + " (role: " + currentUser.accountType + ")",
    "",
    "FAMILY MEMBERS:",
    memberLines,
    "",
    "ALL ITEMS:",
    itemLines,
    "",
    "ROOMS:",
    roomLines,
    "",
    "RECENT HISTORY:",
    historyLines,
    "",
    "ACTIVE BORROWS: " + activeBorrows.length + " currently out." + (activeBorrows.length ? "\n" + borrowLines : ""),
    "",
    "RULES:",
    "- Use ONLY ids from the lists above. Never invent ids.",
    "- Where is X? Check items. If borrowed say who has it; else say it is in owner room.",
    "- What does X have? Filter items where borrowedById = X's member id.",
    "- Who owns X? Find X in items, return ownerName.",
    "- Overdue? List items where overdue=true.",
    "- Return X -> action:return with correct itemId.",
    "- Borrow X for Y -> action:borrow with itemId and borrowerId.",
    "- If not found, say so clearly.",
    (currentUser.accountType === "child" ? "- This user is a child. No household settings changes." : "- This user is a parent with full access."),
    "- Be warm and conversational. Use real names. 1-2 sentences max.",
    "- Reply ONLY with a JSON object. No markdown fences, no extra text.",
    "",
    'RESPONSE FORMAT: {"message":"reply using real names","action":"none|borrow|return|search|looking|navigate","itemId":null,"borrowerId":null,"dueDate":null,"notes":null,"query":null,"itemName":null,"itemEmoji":null,"note":null,"tab":null}',
  ].join("\n");

  var httpRes;
  try {
    httpRes = await fetch("https://api.anthropic.com/v1/messages", {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body:JSON.stringify({ model:"claude-sonnet-4-6", max_tokens:500, system:systemPrompt, messages:[{ role:"user", content:userText }] }),
    });
  } catch (e) {
    var localAnswer = answerLocally(userText, context);
    if (localAnswer) return localAnswer;
    return { message:"I'm having trouble reaching my AI brain right now, but I can still help with your household data. What are you looking for?", action:"none" };
  }

  if (!httpRes.ok) {
    return { message:"The assistant hit an error. Try again in a moment.", action:"none" };
  }

  var data;
  try { data = await httpRes.json(); } catch(e) {
    return { message:"Got a response but could not read it. Try again.", action:"none" };
  }

  var raw = (data.content && data.content[0] && data.content[0].text) || "";
  if (!raw) return { message:"No response. Give it a moment and try again.", action:"none" };

  var tryParse = function(s) { try { return JSON.parse(s); } catch(_) { return null; } };
  var fenced = raw.replace(/^```(?:json)?\s*/i,"").replace(/\s*```\s*$/,"").trim();
  var m = raw.match(/\{[\s\S]*\}/);
  var parsed = tryParse(raw.trim()) || tryParse(fenced) || (m ? tryParse(m[0]) : null);

  if (!parsed) return { message:raw.replace(/```json|```/g,"").trim().slice(0,200), action:"none" };

  return {
    message:    typeof parsed.message    === "string" ? parsed.message    : "Done!",
    action:     typeof parsed.action     === "string" ? parsed.action     : "none",
    itemId:     parsed.itemId     || null,
    borrowerId: parsed.borrowerId || null,
    dueDate:    parsed.dueDate    || null,
    notes:      parsed.notes      || "",
    query:      parsed.query      || null,
    itemName:   parsed.itemName   || null,
    itemEmoji:  parsed.itemEmoji  || null,
    note:       parsed.note       || null,
    tab:        parsed.tab        || null,
  };
};

// ─── ASSISTANT HOOK ───────────────────────────────────────────────────────────
const useAssistant = ({ globalItems, currentUser, addChatMessage, handleItemUpdate, switchTab, history }) => {
  const [open,       setOpen]      = useState(false);
  const [prefs,      setPrefs]     = useState(DEFAULT_ORB_PREFS);
  const [messages,   setMessages]  = useState([]);
  const [listening,  setListening] = useState(false);
  const [thinking,   setThinking]  = useState(false);
  const [answered,   setAnswered]  = useState(false);
  const [orbSuccess, setOrbSuccess]= useState(false);
  const [orbError,   setOrbError]  = useState(false);
  const recRef = useRef(null);

  const addMsg = (role, text, extras={}) => setMessages(prev=>[...prev,{role,text,...extras}]);

  const allItems = Object.entries(globalItems).flatMap(([ownerId,itms])=>
    itms.map(i=>({ ...i, owner:ownerId, ownerName:getMember(ownerId)?.name, borrowedByName:i.borrowedBy?getMember(i.borrowedBy)?.name:null }))
  );

  const dispatchAction = parsed => {
    const { action, itemId, borrowerId, dueDate, notes, query, itemName, itemEmoji, note, tab } = parsed;

    if (action==="borrow" && itemId && borrowerId) {
      const item    = allItems.find(i=>i.id===itemId);
      const borrower= getMember(borrowerId);
      const owner   = item ? getMember(item.owner) : null;
      if (!item) return "Hmm, I couldn't find that one. Try a different name?";
      if (item.status==="borrowed") return (getMember(item.borrowedBy)?.name||"Someone")+" already has the "+item.name+" right now.";
      handleItemUpdate(item.roomId||item.owner, itemId, { status:"borrowed", borrowedBy:borrowerId, dueDate:dueDate||null, notes:notes||"", borrowDate:today(), borrowDateISO:TODAY_ISO });
      const ownerPoss = owner ? owner.name+"'s" : "the";
      return "Got it. "+(borrower?.name||"They")+" borrowed "+ownerPoss+" "+item.name+"."+(dueDate?" Back by "+dueDate:"");
    }

    if (action==="return" && itemId) {
      const item  = allItems.find(i=>i.id===itemId);
      const owner = item ? getMember(item.owner) : null;
      if (!item) return "Hmm, I couldn't find that one.";
      if (item.status!=="borrowed") return item.name+" is already home.";
      handleItemUpdate(item.roomId||item.owner, itemId, { status:"available", borrowedBy:null, dueDate:null, overdue:false, notes:"", returnDate:today(), returnDateISO:TODAY_ISO, condition:"great" });
      const ownerLabel = owner?.id===currentUser?.id ? "your" : (owner ? owner.name+"'s" : "the");
      return "All set! "+ownerLabel+" "+item.name+" is back home.";
    }

    if (action==="looking") {
      addChatMessage({ id:newMsgId(), type:"looking", senderId:currentUser.id, text:note||"", meta:{ itemEmoji:itemEmoji||"\ud83d\udd0d", itemName:itemName||"something" }, timestamp:formatMsgTime(), moderated:false, deletedBy:null });
      return "Posted a Looking For note in the family chat.";
    }

    if (action==="navigate" && tab) { switchTab(tab); return null; }
    return null;
  };

  const handleUserMessage = async text => {
    addMsg("user", text);
    setThinking(true);
    const context = { items:globalItems, members:_liveMembers, currentUser, activeBorrows:allItems.filter(i=>i.status==="borrowed"), history };
    let parsed;
    try { parsed = await callAI(text, context); }
    catch(e) { parsed = { message:"Something unexpected happened. Try again!", action:"none" }; }
    setThinking(false);

    const actionResult = dispatchAction(parsed);
    const isErr = parsed.message && (parsed.message.includes("offline")||parsed.message.includes("hit an error")||parsed.message.includes("could not read"));
    if (isErr) {
      setOrbError(true); setTimeout(()=>setOrbError(false), 1400);
      setAnswered(true); setTimeout(()=>setAnswered(false), 2800);
    } else if (actionResult && parsed.action!=="none") {
      setOrbSuccess(true); setTimeout(()=>{ setOrbSuccess(false); setAnswered(true); }, 900);
      setTimeout(()=>setAnswered(false), 3700);
    } else {
      setAnswered(true); setTimeout(()=>setAnswered(false), 2800);
    }

    let searchResults = null;
    if (parsed.action==="search" && parsed.query) {
      const q = parsed.query.toLowerCase();
      searchResults = allItems.filter(i=>i.name.toLowerCase().includes(q)||(i.ownerName||"").toLowerCase().includes(q));
    }

    addMsg("assistant", parsed.message, { actionResult:actionResult||undefined, searchResults:searchResults||undefined });
    speakNaturally(parsed.message, 0.92);
  };

  const startListening = useCallback(()=>{
    if (!("webkitSpeechRecognition" in window)&&!("SpeechRecognition" in window)){
      addMsg("assistant","Voice input isn't available in this browser. Try typing instead.");
      return;
    }
    const SR = window.SpeechRecognition||window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang="en-US"; rec.interimResults=false; rec.maxAlternatives=1;
    rec.onresult = e => { setListening(false); handleUserMessage(e.results[0][0].transcript); };
    rec.onerror  = ()=>setListening(false);
    rec.onend    = ()=>setListening(false);
    rec.start(); recRef.current=rec; setListening(true);
  }, [prefs.voiceId, globalItems, currentUser]);

  const stopListening = useCallback(()=>{ recRef.current?.stop(); }, []);

  return { open,setOpen, prefs,setPrefs, messages, listening,thinking,answered,orbSuccess,orbError, handleUserMessage,startListening,stopListening };
};

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
// ─── HOUSEHOLD CODE UTILS ──────────────────────────────────────────────────────────────
// ─── ONBOARDING SCREEN ──────────────────────────────────────────────────────────────
const OnboardingScreen = ({ onComplete }) => {
  const [path,  setPath]  = useState("choose");
  const [step,  setStep]  = useState(0);
  const [name,  setName]  = useState("");
  const [avatar,setAvatar]= useState(MEMBER_EMOJIS[0]);
  const [color, setColor] = useState(MEMBER_COLORS[0]);
  const [joinCode, setJoinCode] = useState("");
  const [joinError,setJoinError]= useState("");
  const [copied,   setCopied]   = useState(false);
  const nameRef     = useRef(null);
  const joinNameRef = useRef(null);
  const [myCode] = useState(()=>genCode());
  const handleFinish = (code) => {
    const n = nameRef.current?.value?.trim() || joinNameRef.current?.value?.trim() || name || "You";
    onComplete({ id:"m1", name:n, avatar, color, role:"Owner", accountType:"parent" }, code||myCode);
  };
  const features = [
    { icon:"\ud83c\udfe0", label:"Organize by room" },
    { icon:"\ud83d\udcdd", label:"Due dates and reminders" },
    { icon:"\ud83d\udc65", label:"Track who has what" },
    { icon:"\ud83d\udcac", label:"Family chat built in" },
  ];
  const Wrap = ({children}) => (
    <div style={{ minHeight:"100vh",maxWidth:480,margin:"0 auto",
      background:C.bg,fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
      color:C.textPrimary,display:"flex",flexDirection:"column" }}>
      {children}
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}} @keyframes orbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`}</style>
    </div>
  );
  if(path==="choose") return (
    <Wrap>
      <div style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"48px 28px 48px",animation:"fadeIn 0.4s ease" }}>
        <div style={{ marginBottom:28,filter:"drop-shadow(0 0 18px "+C.accent+"66)",animation:"orbFloat 3.8s ease-in-out infinite" }}>
          <img src={OTTER_IMG} alt="Borrowly" style={{ width:110,height:110,objectFit:"contain" }}/>
        </div>
        <h1 style={{ margin:"0 0 8px",fontSize:32,fontWeight:800,color:C.textPrimary,textAlign:"center" }}>Borrowly</h1>
        <p style={{ margin:"0 0 32px",fontSize:15,color:C.textSecondary,textAlign:"center" }}>The family borrowing tracker.</p>
        <div style={{ width:"100%",display:"flex",flexDirection:"column",gap:10,marginBottom:32 }}>
          {features.map((f,i)=>(
            <div key={i} style={{ display:"flex",alignItems:"center",gap:14,background:C.card,border:"1px solid "+C.cardBorder,borderRadius:16,padding:"13px 18px" }}>
              <span style={{ fontSize:22,flexShrink:0 }}>{f.icon}</span>
              <span style={{ fontSize:14,fontWeight:600,color:C.textPrimary }}>{f.label}</span>
            </div>
          ))}
        </div>
        <button onClick={()=>setPath("create")} style={{ width:"100%",padding:"16px",borderRadius:16,border:"none",background:C.accent,color:"#fff",fontSize:16,fontWeight:700,cursor:"pointer",boxShadow:"0 0 28px "+C.accentGlow,marginBottom:12 }}>Create a household</button>
        <button onClick={()=>setPath("join")} style={{ width:"100%",padding:"16px",borderRadius:16,border:"1.5px solid "+C.cardBorder,background:"none",color:C.textPrimary,fontSize:16,fontWeight:600,cursor:"pointer",marginBottom:20 }}>Join with a code</button>
        <p style={{ margin:0,fontSize:12,color:C.textMuted,textAlign:"center" }}>No account needed.</p>
      </div>
    </Wrap>
  );
  if(path==="join") return (
    <Wrap>
      <div style={{ flex:1,display:"flex",flexDirection:"column",padding:"64px 28px 48px" }}>
        <button onClick={()=>setPath("choose")} style={{ background:"none",border:"none",cursor:"pointer",color:C.textSecondary,fontSize:14,fontWeight:500,padding:0,marginBottom:32,display:"flex",alignItems:"center",gap:6,alignSelf:"flex-start" }}>
          <span style={{ fontSize:18 }}>{"\u2039"}</span> Back
        </button>
        <h2 style={{ margin:"0 0 8px",fontSize:26,fontWeight:800,color:C.textPrimary }}>Join a household</h2>
        <p style={{ margin:"0 0 28px",fontSize:14,color:C.textSecondary,lineHeight:1.5 }}>Ask the household owner for their 6-character code.</p>
        <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>HOUSEHOLD CODE</p>
        <input value={joinCode} onChange={e=>{setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6));setJoinError("");}} maxLength={6} placeholder="e.g. BRW7K2"
          style={{ width:"100%",background:C.card,border:"1.5px solid "+(joinError?C.danger:joinCode.length===6?C.accent:C.cardBorder),borderRadius:14,padding:"18px",color:C.textPrimary,fontSize:28,fontWeight:800,outline:"none",letterSpacing:"0.25em",textAlign:"center",boxSizing:"border-box",marginBottom:joinError?8:20 }}/>
        {joinError&&<p style={{ margin:"0 0 16px",fontSize:13,color:C.danger,background:C.dangerSoft,borderRadius:10,padding:"8px 12px",textAlign:"center" }}>{joinError}</p>}
        <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>YOUR NAME</p>
        <input ref={joinNameRef} defaultValue="" maxLength={30} placeholder="What should we call you?"
          style={{ width:"100%",background:C.card,border:"1.5px solid "+C.cardBorder,borderRadius:14,padding:"16px 18px",color:C.textPrimary,fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:"auto" }}/>
        <button onClick={()=>{ const n=joinNameRef.current?.value?.trim(); if(!n||joinCode.length!==6)return; setName(n); handleFinish(joinCode); }}
          disabled={joinCode.length!==6}
          style={{ width:"100%",padding:"16px",borderRadius:16,border:"none",background:joinCode.length===6?C.accent:C.textMuted,color:"#fff",fontSize:16,fontWeight:700,marginTop:32,cursor:joinCode.length===6?"pointer":"not-allowed",boxShadow:joinCode.length===6?"0 0 24px "+C.accentGlow:"none" }}>Join Household</button>
      </div>
    </Wrap>
  );
  return (
    <Wrap>
      {step===0&&(
        <div style={{ flex:1,display:"flex",flexDirection:"column",padding:"64px 28px 48px" }}>
          <button onClick={()=>setPath("choose")} style={{ background:"none",border:"none",cursor:"pointer",color:C.textSecondary,fontSize:14,fontWeight:500,padding:0,marginBottom:32,display:"flex",alignItems:"center",gap:6,alignSelf:"flex-start" }}><span style={{ fontSize:18 }}>{"\u2039"}</span> Back</button>
          <p style={{ margin:"0 0 6px",fontSize:11,fontWeight:700,color:C.accent,letterSpacing:"0.1em" }}>STEP 1 OF 2</p>
          <h2 style={{ margin:"0 0 8px",fontSize:26,fontWeight:800,color:C.textPrimary }}>{"What\u2019s your name?"}</h2>
          <p style={{ margin:"0 0 28px",fontSize:14,color:C.textSecondary,lineHeight:1.5 }}>{"This is how you\u2019ll appear to household members."}</p>
          <input ref={nameRef} defaultValue="" onKeyDown={e=>{ if(e.key==="Enter"&&e.target.value.trim()){setName(e.target.value.trim());setStep(1);} }} maxLength={30} autoFocus placeholder={"Your name\u2026"}
            style={{ width:"100%",background:C.card,border:"1.5px solid "+C.accent,borderRadius:14,padding:"16px 18px",color:C.textPrimary,fontSize:18,outline:"none",boxSizing:"border-box",marginBottom:"auto" }}/>
          <button onClick={()=>{ const v=nameRef.current?.value?.trim(); if(v){setName(v);setStep(1);} }}
            style={{ width:"100%",padding:"15px",borderRadius:16,border:"none",background:C.accent,color:"#fff",fontSize:16,fontWeight:700,marginTop:32,cursor:"pointer",boxShadow:"0 0 24px "+C.accentGlow }}>Continue</button>
        </div>
      )}
      {step===1&&(
        <div style={{ flex:1,display:"flex",flexDirection:"column",padding:"64px 28px 48px" }}>
          <button onClick={()=>setStep(0)} style={{ background:"none",border:"none",cursor:"pointer",color:C.textSecondary,fontSize:14,fontWeight:500,padding:0,marginBottom:32,display:"flex",alignItems:"center",gap:6,alignSelf:"flex-start" }}><span style={{ fontSize:18 }}>{"\u2039"}</span> Back</button>
          <p style={{ margin:"0 0 6px",fontSize:11,fontWeight:700,color:C.accent,letterSpacing:"0.1em" }}>STEP 2 OF 2</p>
          <h2 style={{ margin:"0 0 8px",fontSize:26,fontWeight:800,color:C.textPrimary }}>Pick your look</h2>
          <div style={{ display:"flex",justifyContent:"center",margin:"16px 0 20px" }}>
            <div style={{ width:76,height:76,borderRadius:"50%",background:color+"22",border:"3px solid "+color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,boxShadow:"0 0 24px "+color+"55",transition:"all 0.18s" }}>{avatar}</div>
          </div>
          <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em" }}>AVATAR</p>
          <div style={{ display:"flex",gap:6,flexWrap:"wrap",marginBottom:18 }}>
            {MEMBER_EMOJIS.map(e=>(<button key={e} onClick={()=>setAvatar(e)} style={{ width:42,height:42,borderRadius:12,fontSize:22,background:avatar===e?color+"22":C.card,border:"2px solid "+(avatar===e?color:C.cardBorder),cursor:"pointer" }}>{e}</button>))}
          </div>
          <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.07em" }}>COLOR</p>
          <div style={{ display:"flex",gap:10,flexWrap:"wrap",marginBottom:"auto" }}>
            {MEMBER_COLORS.map(col=>(<button key={col} onClick={()=>setColor(col)} style={{ width:38,height:38,borderRadius:"50%",background:col,border:"3px solid "+(color===col?"#fff":"transparent"),cursor:"pointer" }}/>))}
          </div>
          <button onClick={()=>handleFinish()} style={{ width:"100%",padding:"15px",borderRadius:16,border:"none",background:color,color:"#fff",fontSize:16,fontWeight:700,marginTop:32,cursor:"pointer",boxShadow:"0 0 24px "+color+"66" }}>Enter Borrowly</button>
        </div>
      )}
    </Wrap>
  );
};

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const genCode = () => { const a=[]; for(let i=0;i<6;i++) a.push(CHARS[Math.floor(Math.random()*CHARS.length)]); return a.join(""); };

// ─── CONNECT PAGE ──────────────────────────────────────────────────────────────────────
const ConnectPage = ({ householdCode }) => {
  const [tab,setTab]=useState("share");
  const [joinCode,setJoinCode]=useState("");
  const [joinError,setJoinError]=useState("");
  const [joinOk,setJoinOk]=useState(false);
  const [copied,setCopied]=useState(false);
  const chars=(householdCode||"------").split("");
  const handleCopy=()=>{ if(navigator.clipboard)navigator.clipboard.writeText(householdCode).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2500);}); else{setCopied(true);setTimeout(()=>setCopied(false),2500);} };
  const handleJoin=()=>{ const c=joinCode.trim().toUpperCase(); if(c.length!==6){setJoinError("Enter the full 6-character code.");return;} setJoinError(""); setJoinOk(true); };
  return(
    <div style={{ paddingBottom:110 }}>
      <div style={{ padding:"52px 20px 22px",background:"linear-gradient(180deg,"+C.accent+"09 0%,transparent 100%)" }}>
        <p style={{ margin:"0 0 3px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>HOUSEHOLD</p>
        <h1 style={{ margin:0,fontSize:26,fontWeight:800,color:C.textPrimary }}>Connect</h1>
        <p style={{ margin:"5px 0 0",fontSize:13,color:C.textSecondary }}>Share your code or join another household.</p>
      </div>
      <div style={{ padding:"0 20px 0",display:"flex",gap:8,marginBottom:24 }}>
        {[{id:"share",label:"My Code"},{id:"join",label:"Join"}].map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1,padding:"10px",borderRadius:14,cursor:"pointer",background:tab===t.id?C.accent:C.card,border:"1.5px solid "+(tab===t.id?C.accent:C.cardBorder),color:tab===t.id?"#fff":C.textSecondary,fontSize:14,fontWeight:tab===t.id?700:500,transition:"all 0.18s" }}>{t.label}</button>
        ))}
      </div>
      <div style={{ padding:"0 20px" }}>
        {tab==="share"&&(
          <div>
            <div style={{ background:C.card,border:"1px solid "+C.cardBorder,borderRadius:24,padding:"28px 20px 24px",display:"flex",flexDirection:"column",alignItems:"center",marginBottom:20 }}>
              <p style={{ margin:"0 0 6px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>YOUR HOUSEHOLD CODE</p>
              <div style={{ display:"flex",gap:8,margin:"16px 0 20px" }}>
                {chars.map((ch,i)=>(<div key={i} style={{ width:40,height:52,borderRadius:12,background:C.surface,border:"1.5px solid "+C.accent+"66",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,color:C.accent,fontFamily:"monospace" }}>{ch}</div>))}
              </div>
              <button onClick={handleCopy} style={{ padding:"12px 28px",borderRadius:14,background:copied?C.successSoft:C.accentSoft,border:"1.5px solid "+(copied?C.success:C.accent),color:copied?C.success:C.accent,fontSize:14,fontWeight:700,cursor:"pointer",transition:"all 0.2s" }}>{copied?"\u2713 Copied!":"Copy Code"}</button>
            </div>
            <div style={{ background:C.card,border:"1px solid "+C.cardBorder,borderRadius:18,padding:"18px" }}>
              <p style={{ margin:"0 0 10px",fontSize:13,fontWeight:700,color:C.textPrimary }}>How to invite family members</p>
              {[{n:"1",text:"Share your code above with a family member."},
                {n:"2",text:"They open Borrowly and tap \"Join with a code\"."},
                {n:"3",text:"They enter your 6-character code to connect."}].map(s=>(
                <div key={s.n} style={{ display:"flex",gap:12,alignItems:"flex-start",marginBottom:10 }}>
                  <div style={{ width:24,height:24,borderRadius:"50%",flexShrink:0,background:C.accentSoft,border:"1px solid "+C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:C.accent }}>{s.n}</div>
                  <p style={{ margin:0,fontSize:13,color:C.textSecondary,lineHeight:1.5,paddingTop:2 }}>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab==="join"&&(
          <div>
            {joinOk?(
              <div style={{ textAlign:"center",padding:"40px 20px" }}>
                <div style={{ fontSize:56,marginBottom:16 }}>{"\u2705"}</div>
                <h3 style={{ margin:"0 0 8px",fontSize:20,fontWeight:800,color:C.textPrimary }}>Request sent!</h3>
                <p style={{ margin:0,fontSize:14,color:C.textSecondary,lineHeight:1.5 }}>Code <strong style={{ color:C.accent }}>{joinCode.toUpperCase()}</strong> received. The household owner will see your request.</p>
              </div>
            ):(
              <div>
                <p style={{ margin:"0 0 8px",fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>ENTER HOUSEHOLD CODE</p>
                <input value={joinCode} onChange={e=>{setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6));setJoinError("");}} onKeyDown={e=>e.key==="Enter"&&handleJoin()} maxLength={6} placeholder="e.g. BRW7K2" autoFocus
                  style={{ width:"100%",background:C.card,border:"1.5px solid "+(joinError?C.danger:joinCode.length===6?C.success:C.cardBorder),borderRadius:16,padding:"20px",color:C.textPrimary,fontSize:30,fontWeight:800,letterSpacing:"0.3em",textAlign:"center",outline:"none",boxSizing:"border-box",marginBottom:12 }}/>
                {joinError&&<p style={{ margin:"0 0 16px",fontSize:13,color:C.danger,background:C.dangerSoft,borderRadius:10,padding:"8px 12px",textAlign:"center" }}>{joinError}</p>}
                <button onClick={handleJoin} disabled={joinCode.length!==6} style={{ width:"100%",padding:"14px",borderRadius:14,border:"none",background:joinCode.length===6?C.accent:C.textMuted,color:"#fff",fontSize:15,fontWeight:700,cursor:joinCode.length===6?"pointer":"not-allowed",boxShadow:joinCode.length===6?"0 0 20px "+C.accentGlow:"none" }}>Join Household</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── REPORT PAGE ──────────────────────────────────────────────────────────────────────
const ReportPage = ({ currentUser }) => {
  const [bug,     setBug]     = useState("");
  const [status,  setStatus]  = useState(null); // null | "sending" | "sent" | "error"

  const handleSubmit = () => {
    const text = bug.trim();
    if (!text) return;
    setStatus("sending");
    // Build a mailto link and open it — works without a backend
    const subject = encodeURIComponent("Borrowly Bug Report");
    const body    = encodeURIComponent(
      "Bug report from: " + (currentUser?.name || "Unknown") + "\n\n" + text
    );
    const mailto  = "mailto:carpentercate2@gmail.com?subject=" + subject + "&body=" + body;
    try {
      window.open(mailto, "_blank");
      setStatus("sent");
      setBug("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div style={{ paddingBottom:110 }}>
      {/* Header */}
      <div style={{ padding:"52px 20px 24px",
        background:"linear-gradient(180deg,"+C.accent+"09 0%,transparent 100%)" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:6 }}>
          <span style={{ fontSize:22 }}>{"\ud83d\udea9"}</span>
          <p style={{ margin:0,fontSize:11,fontWeight:700,color:C.textMuted,letterSpacing:"0.08em" }}>FEEDBACK</p>
        </div>
        <h1 style={{ margin:"0 0 8px",fontSize:26,fontWeight:800,color:C.textPrimary }}>Report a Bug</h1>
        <p style={{ margin:0,fontSize:14,color:C.textSecondary,lineHeight:1.5 }}>
          Borrowly is currently in beta. If you run into anything unexpected, let us know!
        </p>
      </div>

      <div style={{ padding:"0 20px" }}>

        {/* Beta badge */}
        <div style={{ display:"flex",alignItems:"center",gap:12,
          background:C.accent+"14",border:"1px solid "+C.accent+"44",
          borderRadius:16,padding:"14px 16px",marginBottom:24 }}>
          <span style={{ fontSize:26 }}>{"\ud83d\udc27"}</span>
          <div>
            <p style={{ margin:"0 0 2px",fontSize:13,fontWeight:700,color:C.accent }}>Beta Version</p>
            <p style={{ margin:0,fontSize:12,color:C.textSecondary,lineHeight:1.4 }}>
              You're using an early version of Borrowly. Bugs are expected and your reports help us fix them fast.
            </p>
          </div>
        </div>

        {/* Report form */}
        <p style={{ margin:"0 0 10px",fontSize:11,fontWeight:700,
          color:C.textMuted,letterSpacing:"0.08em" }}>DESCRIBE THE ISSUE</p>
        <textarea
          value={bug} onChange={e=>setBug(e.target.value)}
          placeholder={"What went wrong? What were you doing when it happened?\u2026"}
          rows={5}
          style={{ width:"100%",background:C.card,
            border:"1.5px solid "+(bug?C.accent:C.cardBorder),
            borderRadius:16,padding:"14px 16px",color:C.textPrimary,
            fontSize:15,outline:"none",resize:"none",
            boxSizing:"border-box",lineHeight:1.6,
            fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
            marginBottom:16 }}
        />

        {/* Submit button */}
        {status !== "sent" && (
          <button onClick={handleSubmit} disabled={!bug.trim()||status==="sending"}
            style={{ width:"100%",padding:"15px",borderRadius:16,border:"none",
              background:bug.trim()?C.accent:C.textMuted,
              color:"#fff",fontSize:16,fontWeight:700,
              cursor:bug.trim()?"pointer":"not-allowed",
              boxShadow:bug.trim()?"0 0 24px "+C.accentGlow:"none",
              transition:"all 0.2s",marginBottom:12 }}>
            {status==="sending" ? "Opening mail app\u2026" : "Send Bug Report"}
          </button>
        )}

        {/* Success state */}
        {status==="sent" && (
          <div style={{ textAlign:"center",padding:"24px 0",animation:"fadeIn 0.4s ease" }}>
            <div style={{ fontSize:48,marginBottom:12 }}>{"\u2705"}</div>
            <p style={{ margin:"0 0 6px",fontSize:16,fontWeight:700,color:C.textPrimary }}>Thanks for the report!</p>
            <p style={{ margin:"0 0 20px",fontSize:13,color:C.textSecondary }}>Your mail app should have opened with the report pre-filled.</p>
            <button onClick={()=>setStatus(null)}
              style={{ background:"none",border:"1px solid "+C.cardBorder,
                color:C.textSecondary,fontSize:14,cursor:"pointer",
                padding:"10px 20px",borderRadius:12 }}>Submit another</button>
          </div>
        )}

        {/* Error state */}
        {status==="error" && (
          <div style={{ background:C.dangerSoft,border:"1px solid "+C.danger,
            borderRadius:12,padding:"12px 16px",marginBottom:16 }}>
            <p style={{ margin:0,fontSize:13,color:C.danger }}>
              {"Couldn't open your mail app. You can email the report directly to carpentercate2@gmail.com"}
            </p>
          </div>
        )}

        {/* Footer note */}
        <p style={{ margin:"16px 0 0",fontSize:11,color:C.textMuted,textAlign:"center",lineHeight:1.5 }}>
          Reports are sent to carpentercate2@gmail.com
        </p>
      </div>
    </div>
  );
};

export default function Borrowly() {
  const [onboarded,     setOnboarded]     = useState(false);
  const [householdCode, setHouseholdCode] = useState("");
  const [tab, setTab]         = useState("home");
  const [animating, setAnim]  = useState(false);
  const [toast, setToast]     = useState(null);
  const [currentUser, setCurrentUser] = useState(MEMBERS[0]);
  const [liveMembers, setLiveMembers] = useState(()=>{ updateLiveMembers(MEMBERS); return MEMBERS.slice(); });
  const [chatMessages, setChatMessages] = useState(SEED_CHAT);
  const [history, setHistory] = useState(SEED_HISTORY);
  const [rooms,       setRooms]       = useState(SEED_ROOMS);
  const [globalItems, setGlobalItems] = useState({});

  const toastTimer = useRef(null);
  const showToast = useCallback(t=>{
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(()=>setToast(null), t.duration||2800);
  }, []);

  const addChatMessage   = useCallback(msg=>{ setChatMessages(prev=>[...prev,msg]); }, []);
  const deleteChatMessage = useCallback(msgId=>{ setChatMessages(prev=>prev.map(m=>m.id===msgId?{...m,moderated:true}:m)); }, []);

  const switchTab = t => {
    if (t===tab) return;
    setAnim(true); setTab(t);
    setTimeout(()=>setAnim(false), 220);
  };

  const activeBorrows = Object.entries(globalItems).flatMap(([roomId,items])=>
    (items||[]).filter(i=>i.status==="borrowed").map(i=>({...i,roomId,borrowedByName:i.borrowedBy?getMember(i.borrowedBy)?.name:null}))
  );

  const handleItemUpdate = (roomId, itemId, patch) => {
    setGlobalItems(prev=>{
      const oldItem = prev[roomId]?.find(i=>i.id===itemId);
      if (!oldItem) return prev;
      const updated = { ...prev, [roomId]:prev[roomId].map(i=>i.id===itemId?{...i,...patch}:i) };
      if (patch.status==="borrowed" && oldItem.status!=="borrowed") {
        setHistory(h=>[...h,{ id:newHid(),type:"borrow",itemId,itemName:oldItem.name,itemEmoji:oldItem.emoji,itemCategory:oldItem.category,owner:memberId,borrowedBy:patch.borrowedBy,borrowDate:patch.borrowDate||today(),borrowDateISO:patch.borrowDateISO||TODAY_ISO,dueDate:patch.dueDate||null,returnDate:null,notes:patch.notes||"",returnNotes:"",condition:null }]);
        const borrowerName = getMember(patch.borrowedBy)?.name||"Someone";
        const ownerName    = rooms.find(r=>r.id===roomId)?.name||"a room";
        addChatMessage({ id:newMsgId(),type:"system",subtype:"borrow",senderId:null,text:borrowerName+" borrowed "+oldItem.name+" from "+ownerName+".",meta:{ itemEmoji:oldItem.emoji,itemName:oldItem.name,borrower:patch.borrowedBy,owner:memberId,dueDate:patch.dueDate||null },timestamp:formatMsgTime(),moderated:false,deletedBy:null });
      } else if (patch.status==="available" && oldItem.status==="borrowed") {
        setHistory(h=>[...h,{ id:newHid(),type:"return",itemId,itemName:oldItem.name,itemEmoji:oldItem.emoji,itemCategory:oldItem.category,owner:memberId,borrowedBy:oldItem.borrowedBy,borrowDate:oldItem.borrowDate||"",borrowDateISO:oldItem.borrowDateISO||null,dueDate:oldItem.dueDate||null,returnDate:patch.returnDate||today(),returnDateISO:patch.returnDateISO||TODAY_ISO,notes:oldItem.notes||"",returnNotes:patch.returnNotes||"",condition:patch.condition||"great" }]);
        const returnerName = getMember(oldItem.borrowedBy)?.name||"Someone";
        const ownerName2   = rooms.find(r=>r.id===roomId)?.name||"a room";
        addChatMessage({ id:newMsgId(),type:"system",subtype:"return",senderId:null,text:returnerName+" returned "+oldItem.name+" to "+ownerName2+".",meta:{ itemEmoji:oldItem.emoji,itemName:oldItem.name,borrower:oldItem.borrowedBy,owner:memberId,returnDate:patch.returnDate||today() },timestamp:formatMsgTime(),moderated:false,deletedBy:null });
      }
      return updated;
    });
  };

  const handleEditMember = useCallback((memberId, patch) => {
    const oldName = _liveMembers.find(m=>m.id===memberId)?.name||"";
    const newName = (patch.name||"").trim()||oldName;
    setLiveMembers(prev=>{ const next=prev.map(m=>m.id===memberId?{...m,...patch,name:newName}:m); updateLiveMembers(next); return next; });
    setCurrentUser(prev=>prev.id===memberId?{...prev,...patch,name:newName}:prev);
    if (newName!==oldName&&oldName) {
      setChatMessages(prev=>prev.map(msg=>msg.type==="system"&&msg.text?.includes(oldName)?{...msg,text:msg.text.replaceAll(oldName,newName)}:msg));
    }
  }, []);

  const handleDeleteMember = useCallback((memberId, transferToId) => {
    const transferTarget = transferToId;
    setLiveMembers(prev=>{ const next=prev.filter(m=>m.id!==memberId); updateLiveMembers(next); return next; });
    setGlobalItems(prev=>{
      const updated={...prev};
      const items = updated[memberId]||[];
      delete updated[memberId];
      if (transferTarget) updated[transferTarget]=[...(updated[transferTarget]||[]),...items.map(i=>({...i,owner:transferTarget}))];
      return updated;
    });
    if (currentUser?.id===memberId) setCurrentUser(liveMembers.find(m=>m.id!==memberId)||MEMBERS[0]);
  }, [currentUser, liveMembers]);

  const handleAddMember = useCallback(newMember=>{
    setLiveMembers(prev=>{ const next=[...prev,newMember]; updateLiveMembers(next); return next; });
  }, []);

  const handleAddRoom = useCallback(room=>{
    setRooms(prev=>[...prev,room]);
    setGlobalItems(prev=>({...prev,[room.id]:[]}))
  },[]);

  const handleAddItem = useCallback((roomId,item)=>{
    setGlobalItems(prev=>({...prev,[roomId]:[...(prev[roomId]||[]),item]}));
  },[]);

  const assistant = useAssistant({ globalItems, currentUser, addChatMessage, handleItemUpdate, switchTab, history });

  const GlobalRoomsPage = ({currentUser:cu}) => {
    const [openRoom,setOpenRoom]=useState(null);
    if(openRoom){
      const room=rooms.find(r=>r.id===openRoom);
      if(!room){setOpenRoom(null);return null;}
      return <RoomView room={room} items={globalItems[openRoom]||[]}
        onBack={()=>setOpenRoom(null)}
        onItemUpdate={(iid,p)=>handleItemUpdate(openRoom,iid,p)}
        onAddItem={item=>handleAddItem(openRoom,item)}
        showToast={showToast} currentUser={cu}/>;
    }
    const rmap={}; rooms.forEach(r=>{rmap[r.id]=globalItems[r.id]||[];});
    return <RoomsList rooms={rooms} itemsState={rmap}
      onOpenRoom={setOpenRoom} onAddRoom={handleAddRoom}/>;
  };

  applyTheme(assistant.prefs.themeMode || "dark");
  const bgTheme = getBgTheme(assistant.prefs.bgId, assistant.prefs.customBg, assistant.prefs.themeMode);

  const pages = {
    home:      <HomePage activeBorrows={activeBorrows} currentUser={currentUser} members={liveMembers} />,
    rooms:     <GlobalRoomsPage currentUser={currentUser} />,
    history:   <HistoryPage history={history} />,
    chat:      <ChatPage messages={chatMessages} onSend={addChatMessage} onDelete={deleteChatMessage} currentUser={currentUser} />,
    family:    <FamilyPage members={liveMembers} currentUser={currentUser} onEditMember={handleEditMember} onDeleteMember={handleDeleteMember} onAddMember={handleAddMember} showToast={showToast} />,
    connect:   <ConnectPage householdCode={householdCode} currentUser={currentUser} />,
    customize: <CustomizePage prefs={assistant.prefs} onPrefsUpdate={assistant.setPrefs} />,
    report:    <ReportPage currentUser={currentUser} />,
  };

  const handleOnboardingComplete = (me, code) => {
    setLiveMembers([me]); updateLiveMembers([me]); setCurrentUser(me);
    setHouseholdCode(code||""); setOnboarded(true);
  };
  if (!onboarded) { applyTheme("dark"); return <OnboardingScreen onComplete={handleOnboardingComplete} />; }

  return (
    <div style={{ minHeight:"100vh",background:(typeof bgTheme!=="undefined"?bgTheme.bg:C.bg),fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",color:C.textPrimary,maxWidth:480,margin:"0 auto",position:"relative" }}>
      <Toast toast={toast} />
      <BorrowlyOrb prefs={assistant.prefs} onOpen={()=>assistant.setOpen(true)} listening={assistant.listening} thinking={assistant.thinking} answered={assistant.answered} orbSuccess={assistant.orbSuccess} orbError={assistant.orbError} activeTab={tab} />
      <AssistantSheet open={assistant.open} onClose={()=>assistant.setOpen(false)} prefs={assistant.prefs} onPrefsUpdate={assistant.setPrefs} messages={assistant.messages} onUserMessage={assistant.handleUserMessage} listening={assistant.listening} thinking={assistant.thinking} answered={assistant.answered} orbSuccess={assistant.orbSuccess} orbError={assistant.orbError} onVoiceStart={assistant.startListening} onVoiceStop={assistant.stopListening} currentUser={currentUser} />
      <div style={{ opacity:animating?0:1,transform:animating?"translateY(8px) scale(0.99)":"none",transition:"opacity 0.22s ease,transform 0.22s ease" }}>
        {pages[tab]}
      </div>
      <nav style={{ position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:C.navBg,backdropFilter:"blur(20px)",borderTop:"1px solid rgba(255,255,255,0.07)",padding:"10px 0 24px",display:"flex",zIndex:100 }}>
        {NAV.map(item=>{
          const isActive = tab===item.key;
          return (
            <button key={item.key} onClick={()=>switchTab(item.key)} aria-label={item.label} style={{ flex:1,background:"none",border:"none",display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer",padding:"7px 0 5px" }}>
              <div style={{ width:40,height:34,borderRadius:12,background:isActive?C.accentSoft:"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:item.key==="home"?20:17,transition:"all 0.22s ease",boxShadow:isActive?"0 0 14px "+C.accentGlow:"none",transform:isActive?"scale(1.05)":"scale(1)" }}>
                <span style={{ color:isActive?C.accent:C.textMuted }}>{item.icon}</span>
              </div>
              <span style={{ fontSize:10,fontWeight:isActive?700:400,color:isActive?C.accent:C.textMuted }}>{item.label}</span>
              <div style={{ width:isActive?16:0,height:2,borderRadius:1,background:C.accent,transition:"width 0.25s ease",marginTop:1 }} />
            </button>
          );
        })}
      </nav>
      <style>{`
        *,*::before,*::after{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
        html{-webkit-text-size-adjust:100%;}
        body{margin:0;background:${typeof bgTheme!=="undefined"?bgTheme.bg:C.bg};-webkit-font-smoothing:antialiased;overscroll-behavior:none;}
        button,input,textarea,select{font-family:inherit;}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:4px;}
        :focus-visible{outline:2px solid ${C.accent};outline-offset:2px;border-radius:4px;}
        button:focus:not(:focus-visible){outline:none;}
        input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.6);cursor:pointer;}
        textarea::placeholder,input::placeholder{color:${C.textMuted};}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp 0.35s cubic-bezier(.22,1,.36,1) both;}
        @keyframes slideUp{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeSlide{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:translateX(0)}}
        @keyframes sheetUp{from{opacity:0;transform:translateY(60px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(-16px) scale(0.95)}to{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes orbFloatSlow{0%,100%{transform:translateY(0px)}50%{transform:translateY(-5px)}}
        @keyframes orbListenBob{from{transform:scale(1)}to{transform:scale(1.10)}}
        @keyframes orbSpeakPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
        @keyframes orbSuccessBounce{0%{transform:scale(1)}30%{transform:scale(1.22)}55%{transform:scale(0.92)}75%{transform:scale(1.08)}100%{transform:scale(1)}}
        @keyframes orbErrorShake{0%{transform:translateX(0)}15%{transform:translateX(-6px)}30%{transform:translateX(5px)}45%{transform:translateX(-4px)}60%{transform:translateX(3px)}100%{transform:translateX(0)}}
        @keyframes orbDot{0%,80%,100%{transform:scale(0.45);opacity:0.35}40%{transform:scale(1);opacity:1}}
        @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;}}
      `}</style>
    </div>
  );
}

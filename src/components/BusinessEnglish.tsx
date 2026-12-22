import { useRef, useState } from 'react';
import { adultSamples } from '../i18n/content/adultSamples';
import { catalogueLang, catalogueOffer, formatVnd } from '../lib/catalogue';
import type { Locale } from '../i18n/locales';
import { BUSINESS_FORMATS } from '../config/businessEnglish';
import BusinessCheckout from './BusinessCheckout';
import { BusinessDetails, BusinessTracks } from './BusinessGuide';

export const stages = [
['A1','Start at work','Bắt đầu đi làm','Introduce yourself to a new colleague. Give your name and role, then ask theirs.','Làm quen với đồng nghiệp mới. Nêu tên, công việc và hỏi về người đối diện.','Hi, I’m Linh. I work in sales. What do you do?','Say your name and role • Ask for repetition • Check a time • Greet a visitor','Giới thiệu bản thân • Nhờ nhắc lại • Xác nhận giờ • Đón khách'],
['A2','Make arrangements','Sắp xếp công việc','Move a meeting from Tuesday to Wednesday. Ask if the new time works.','Dời cuộc họp từ thứ Ba sang thứ Tư và hỏi xem giờ mới có phù hợp không.','Can we meet on Wednesday at ten instead of Tuesday? Does that work for you?','Read a calendar • Make a request • Confirm by email • Reschedule a call','Đọc lịch • Đưa ra yêu cầu • Xác nhận qua email • Đổi lịch gọi'],
['B1','Give clear updates','Báo cáo tiến độ','A shipment is one day late. Tell your manager what changed and when you will follow up.','Lô hàng chậm một ngày. Hãy báo thay đổi và thời điểm bạn sẽ cập nhật cho quản lý.','The shipment will arrive on Friday instead of Thursday. I’ll check with the driver and update you by noon.','Report progress • Explain a delay • Handle a question • Write the handover','Báo tiến độ • Giải thích chậm trễ • Trả lời câu hỏi • Viết bàn giao'],
['B2','Make a recommendation','Đề xuất giải pháp','A client needs 20 units tomorrow. You have 12. Offer two options and recommend one.','Khách cần 20 sản phẩm vào ngày mai. Bạn có 12. Đưa ra hai lựa chọn và đề xuất một phương án.','We can send 12 tomorrow or all 20 on Friday. I suggest splitting the order so your team can get started. Would that help?','Compare options • Present evidence • Respond to objections • Confirm the decision','So sánh lựa chọn • Trình bày căn cứ • Xử lý phản đối • Xác nhận quyết định'],
['C1','Negotiate terms','Đàm phán điều khoản','Your client wants a shorter deadline with no budget increase. Agree on a trade-off without damaging the relationship.','Khách muốn rút ngắn thời hạn mà không tăng ngân sách. Hãy thương lượng sao cho vẫn giữ được quan hệ.','We can bring the pilot forward if we limit it to one site. Could we agree on the rollout schedule once we have the pilot results?','Identify priorities • Frame concessions • Challenge tactfully • Draft agreed terms','Xác định ưu tiên • Đề nghị nhượng bộ • Phản biện khéo léo • Soạn điều khoản'],
['C2','Lead a difficult discussion','Điều hành thảo luận khó','Sales wants a launch date. Engineering cannot confirm readiness. Reconcile both positions for the board without implying a guarantee.','Bộ phận kinh doanh muốn chốt ngày ra mắt nhưng kỹ thuật chưa thể xác nhận. Hãy tổng hợp hai quan điểm cho ban lãnh đạo mà không hứa chắc.','Sales needs a date to plan around, while Engineering needs one more safety review. Let’s reserve May provisionally and defer any public commitment until the review is complete.','Interpret nuance • Reframe conflict • Brief executives • Defend a decision under pressure','Hiểu sắc thái • Diễn đạt lại bất đồng • Báo cáo điều hành • Bảo vệ quyết định']
];

export function BusinessEnglish({locale}:{locale:Locale}){
 const l=catalogueLang(locale), vi=l==='vi', t=(a:string,b:string)=>vi?b:a;
 const [index,setIndex]=useState(0);
 const [open,setOpen]=useState(0);
 const viewer=useRef<HTMLDialogElement>(null);
 const sample=adultSamples[open], pick=vi?1:0;
 const s=stages[index];
 const base=catalogueOffer('lesson-single-adult').price_vnd;
 const money=(n:number)=>formatVnd(Math.round(n),l);
 const formats=BUSINESS_FORMATS.map(f=>[f.name[l],f.amountVnd,f.minutes,f.min,f.max,f.detail[l]] as const);
 const [choice,choose]=useState(0),[count,change]=useState(1);
 const [label,amount,minutes,min,max,detail]=formats[choice];
 const group=max>1;
 const quote=label+' · '+count+' '+t(count===1?'participant':'participants','người')+' · '+minutes+' '+t('min','phút')+' · '+money(amount);
 const mail='mailto:info@jurassicenglish.com?subject='+encodeURIComponent('Business English | '+s[0]+' | '+label)+'&body='+encodeURIComponent(quote+'\n'+t('My situation to practise: \nTwo possible times: \nDistrict, or online: ','Tình huống cần luyện: \nHai khung giờ phù hợp: \nKhu vực, hoặc trực tuyến: ')+(BUSINESS_FORMATS[choice].company?t('\nPerson authorised to book: \nInvoice details needed: \nReporting needed: ','\nNgười có thẩm quyền đăng ký: \nThông tin xuất hóa đơn: \nYêu cầu báo cáo: '):'')+t('\nPlease confirm the full fee and availability.','\nVui lòng xác nhận tổng học phí và lịch học.'));
 return <main id="main-content" tabIndex={-1} lang={l}>
 <div className="be be-top">
 <section className="be-intro"><div>
 <p className="be-over">{t('For adult learners','Dành cho người lớn')}　/　Jurassic English</p>
 <h1>{t('Business English','Tiếng Anh')}<br/><em>{t('for real work.','cho công việc.')}</em></h1>
 <p className="be-lead">{t('From your first introduction to a difficult negotiation, practise the conversations you need at work with Mr. Jay.','Từ lần đầu tự giới thiệu đến một cuộc đàm phán khó, hãy luyện những tình huống bạn gặp trong công việc cùng thầy Jay.')}</p>
 <p className="be-rate">{t('Hanoi in person · Online across Vietnam','Trực tiếp ở Hà Nội · Trực tuyến toàn quốc')}<br/>{t('Private online','Cá nhân trực tuyến')} <strong>{money(base)}</strong> · {t('60 min','60 phút')}</p>
 <div className="be-actions"><a className="be-go" href="#be-rates">{t('Compare all six fees','Xem sáu mức học phí')} ↓</a><a href="#be-samples">{t('See sample pages','Xem trang mẫu')}</a><a href="#be-practice">{t('Try a lesson','Học thử')}</a></div>
 </div>
 <figure><img src="/images/mr-jay-portrait.webp" alt="Nathaniel Jay Adams" width="420" height="420"/><figcaption><b>Nathaniel Jay Adams</b><span>{t('Your Business English teacher','Giáo viên tiếng Anh công việc')}</span></figcaption></figure>
 </section>
 <section id="be-samples">
 <p className="be-over">{t('Sample pages  /  Speaking first','Trang mẫu  /  Ưu tiên luyện nói')}</p>
 <h2>{t('See what you will learn to say.','Xem trước những điều bạn sẽ luyện nói.')}</h2>
 <p>{t('One example from each part of the programme. Every example starts with something to say aloud. Sample pages are in English.','Mỗi phần của chương trình có một ví dụ. Ví dụ nào cũng bắt đầu bằng một tình huống để nói thành tiếng. Trang mẫu viết bằng tiếng Anh.')}</p>
 <ul className="be-samples">{adultSamples.map((a,i)=><li key={a.id}><button type="button" onClick={()=>{setOpen(i);viewer.current?.showModal()}}>
 <img src={'/adult-samples/'+a.id+'.webp'} alt={a.alt[pick]} width="1200" height="1699" loading="lazy" draggable={false} onContextMenu={e=>e.preventDefault()}/>
 <small>{a.section[pick]} · {a.level}</small><b>{a.title[pick]}</b><span>{t('Open sample','Mở trang mẫu')}</span></button></li>)}</ul>
 <dialog ref={viewer} className="be-viewer" aria-label={sample.title[pick]} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
 <form method="dialog"><b>{sample.section[pick]}</b><button>{t('Close','Đóng')} ✕</button></form>
 <img key={sample.id} src={'/adult-samples/'+sample.id+'.webp'} alt={sample.alt[pick]} width="1200" height="1699" loading="lazy" draggable={false} onContextMenu={e=>e.preventDefault()}/>
 <details><summary>{t('Read as text','Đọc dạng văn bản')}</summary><div lang="en"><p><b>{sample.title[0]} ({sample.level})</b></p><p>{sample.task}</p>
 {sample.blocks.map(b=><div key={b.heading}><h3>{b.heading}</h3><ul>{b.lines.map(x=><li key={x}>{x}</li>)}</ul></div>)}</div></details>
 </dialog></section>
 <section id="be-rates">
 <p className="be-over">{t('Lesson formats  /  Fees','Hình thức học  /  Học phí')}</p>
 <h2>{t('Where would you like to learn?','Bạn muốn học ở đâu?')}</h2>
 <p>{t('Choose a lesson below. Group prices cover the whole class.','Chọn hình thức bên dưới. Học phí nhóm áp dụng cho cả lớp.')}</p>
 <div className="be-options" role="group" aria-label={t('Lesson format','Hình thức học')}>{formats.map(([name,price,time,lo,hi],i)=><button type="button" key={i} aria-pressed={i===choice} onClick={()=>{choose(i);change(hi===1?1:4)}}><b>{name}</b><span>{time} {t('min','phút')} · {hi===1?lo:lo+'–'+hi} {t(hi===1?'learner':'learners','người')}</span><b>{money(price)}</b></button>)}</div>
 <div className="be-quote"><div><h3>{label}</h3><p>{detail}</p>
 {group&&<label>{t('Group size','Sĩ số')} <select value={count} onChange={e=>change(Number(e.target.value))}>{Array.from({length:max-min+1},(_,i)=><option key={i} value={i+min}>{i+min}</option>)}</select></label>}</div>
 <div aria-live="polite"><small>{t('One session','Một buổi')}</small><h3>{money(amount)} {group?t('total','cả nhóm'):''}</h3>
 {group&&<p>{t('Approx. per person','Bình quân mỗi người')} · {money(amount/count)}</p>}
 <p>{t('Four sessions','Bốn buổi')} · {money(4*amount)}</p>
 <a className="be-go" href="#be-book">{t('Book and pay','Đặt lịch và thanh toán')} ↓</a> <a href="#be-contact">{t('Ask about this format','Hỏi về hình thức này')} →</a></div></div>
 <p className="be-note">{t('Local travel is included for agreed Hanoi locations within 20 minutes each way from the teacher’s starting point. Longer trips need a separate quote. Each person pays for their own drink. The organiser provides the room and pays any room hire. We confirm the full cost before you book.','Đã gồm chi phí di chuyển đến địa điểm đã thống nhất ở Hà Nội trong phạm vi 20 phút mỗi chiều từ nơi thầy xuất phát. Đi xa hơn cần báo giá riêng. Mỗi người tự trả tiền đồ uống. Bên tổ chức bố trí và trả phí thuê phòng nếu có. Tổng chi phí sẽ được xác nhận trước khi đặt lịch.')}</p></section>
 </div>
 <section id="be-book" aria-labelledby="be-book-title" className="mx-auto max-w-5xl scroll-mt-28 px-5 pb-12 pt-4">
 <h2 id="be-book-title">{t('Book and pay','Đặt lịch và thanh toán')}</h2>
 <p className="mt-2 max-w-2xl text-sb-ink">{t('First agree a time with Mr. Jay. Then get your own QR code for the format you chose above.','Trước tiên, hãy chốt lịch với thầy Jay. Sau đó, lấy mã QR riêng cho hình thức bạn đã chọn ở trên.')}</p>
 <BusinessCheckout key={BUSINESS_FORMATS[choice].id} locale={locale} format={BUSINESS_FORMATS[choice]} count={count}/>
 </section>
 <div className="be be-rest">
 <BusinessTracks l={l}/>
 <section id="be-practice"><p className="be-over">{t('Sample lesson  /  Choose a starting point','Học thử  /  Chọn điểm bắt đầu')}</p>
 <h2>{t('What do you need to say?','Bạn cần nói gì?')}</h2>
 <p>{t('Pick a task you would like to practise. New to English? Start with A1 and follow the example.','Chọn tình huống bạn muốn luyện. Nếu mới bắt đầu, hãy chọn A1 và làm theo câu mẫu.')}</p>
 <div className="be-levels" role="group" aria-label={t('Practice levels','Trình độ luyện tập')}>{stages.map((a,i)=><button key={a[0]} type="button" aria-pressed={i===index} onClick={()=>setIndex(i)}><b>{a[0]}</b>{a[vi?2:1]}</button>)}</div>
 <div className="be-task" aria-live="polite" key={index}><div><small>{s[0]}　/　{t('Say it aloud','Thử nói thành tiếng')}</small><h3>{s[vi?4:3]}</h3><details><summary>{t('Show a model answer','Xem câu trả lời mẫu')}</summary><p lang="en">{s[5]}</p><p>{t('Now try again. Change one detail to make it yours.','Hãy thử lại và thay một chi tiết cho phù hợp với bạn.')}</p></details></div>
 <div><small>{t('Your four lessons','Bốn buổi học của bạn')}</small><ol>{s[vi?7:6].split(' • ').map(x=><li key={x}>{x}</li>)}</ol></div></div>
 <p className="be-note">{t('The CEFR levels guide task choice. This activity does not assess or certify your level.','Các bậc CEFR giúp bạn chọn nhiệm vụ. Hoạt động này không đánh giá hay cấp chứng chỉ trình độ.')}</p></section>
 <section className="be-plan"><p className="be-over">{t('60-minute lesson','Buổi học 60 phút')}</p><h2>{t('One task. Two attempts.','Một tình huống. Hai lần thực hành.')}</h2>
 <div>{[[10,'Set the scene','Chọn tình huống','Pick a meeting, email or call. Identify who needs to act.','Chọn cuộc họp, email hoặc cuộc gọi. Xác định ai cần hành động.'],[20,'Try it together','Thực hành cùng thầy','Practise with Jay. Hear a model and get focused feedback on your first attempt.','Luyện cùng thầy Jay, nghe mẫu và nhận góp ý cụ thể.'],[30,'Try a new version','Thử tình huống mới','Change a detail, respond again and leave with a revised example and a practice task.','Thay đổi một chi tiết, trả lời lại và mang về bài mẫu đã sửa cùng bài tập.']].map(a=><article key={a[0]}><small>{a[0]} {t('MIN','PHÚT')}</small><h3>{a[vi?2:1]}</h3><p>{a[vi?4:3]}</p></article>)}</div><p>{t('In 90-minute classes, add 20 minutes of paired practice and 10 minutes for the group to agree on next steps.','Với lớp 90 phút, thêm 20 phút luyện theo cặp và 10 phút để nhóm thống nhất bước tiếp theo.')}</p></section>
 <BusinessDetails l={l}/>
 <section id="be-contact"><p>{quote}</p><a href="#be-rates" className="be-change">{t("Change format","Đổi hình thức")}</a><h2>{t('Bring one work situation.','Bạn muốn luyện tình huống nào?')}</h2><p>{t('Start with one lesson or ask about a four-lesson plan. Email your goal and preferred time. We’ll confirm availability and the fee before you decide. Leave out company names and confidential details.','Bạn có thể bắt đầu với một buổi hoặc hỏi về lộ trình bốn buổi. Hãy gửi mục tiêu và giờ học mong muốn. Chúng tôi sẽ xác nhận lịch và học phí trước khi bạn quyết định. Không gửi tên công ty hay thông tin mật.')}</p>
 <div className="be-actions"><a href={mail} className="be-go">{t('Enquire by email','Liên hệ qua email')} ↗</a><a href="https://zalo.me/84396085076" rel="noopener noreferrer">Zalo ↗</a><span>info@jurassicenglish.com</span></div>
 <p className="be-note">{t('An email enquiry does not reserve a time or take payment.','Gửi email không đồng nghĩa với giữ chỗ hoặc thanh toán.')}</p></section>
 </div>
 </main>
}

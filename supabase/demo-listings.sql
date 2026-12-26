-- Invented listings for the test version of the site: five per section, three published and two waiting for review.
-- Run in the Supabase SQL Editor. Running it again adds nothing twice.
-- Names and addresses use the reserved ".example" ending, so none of them belongs to a real person or company.
--
-- Remove them before launch:
--   delete from public.listings where id::text like '00000000-0000-4000-8000-%';

begin;

-- They belong to the test seller, the owner of the "beartist.ge" listing. Without that listing this stops with an error.
create temporary table demo on commit drop as
select seller_id from public.listings where title = 'beartist.ge';

insert into public.listings
  (id, seller_id, asset_type, status, title, description, price, currency, tech_stack,
   category, live_url, hosting, monthly_traffic, monthly_revenue, platform, downloads, registrar, expires_on, created_at)
select
  ('00000000-0000-4000-8000-' || lpad(v.n::text, 12, '0'))::uuid, (select seller_id from demo),
  v.asset_type, v.status, v.title, v.description || E'\n\nეს სატესტო განცხადებაა.', v.price, v.currency, v.tech_stack::text[],
  v.category, v.live_url, v.hosting, v.traffic, v.revenue, v.platform, v.downloads, v.registrar, v.expires_on::date,
  now() - v.n * interval '1 minute'
from (values
  -- Websites
  (1, 'website', 'approved', 'ხელნაკეთი სამკაულების მაღაზია', 'მოქმედი ონლაინ მაღაზია 140 პროდუქტით, კალათითა და შეკვეთების მართვის პანელით. გადაეცემა კოდი, დიზაინი და ფოტოები.', 4500, 'GEL', '{Next.js,PostgreSQL}', 'ecommerce', 'https://samkauli.example', 'Vercel', 8200, 1100, null, null, null, null),
  (2, 'website', 'approved', 'ლაშქრობის ბლოგი', '90 სტატია საქართველოს სალაშქრო მარშრუტებზე, რუკებითა და ფოტოებით. ვიზიტორების უმეტესობა საძიებოდან შემოდის.', 1800, 'GEL', '{WordPress}', 'blog', 'https://lashqroba.example', 'Hetzner', 15400, 320, null, null, null, null),
  (3, 'website', 'approved', 'ინვოისების სერვისი მცირე ბიზნესისთვის', 'ინვოისების შექმნა, გაგზავნა და გადახდების აღრიცხვა. 60 ფასიანი მომხმარებელი, თვიური გამოწერა.', 9500, 'USD', '{React,Node.js,PostgreSQL}', 'saas', 'https://invoisi.example', 'AWS', 3100, 1450, null, null, null, null),
  (4, 'website', 'pending', 'სტომატოლოგიური კლინიკის საიტი', 'მზა საიტი ონლაინ ჩაწერით, ექიმების გვერდებითა და ფასების ცხრილით. ქართულ და ინგლისურ ენებზე.', 1200, 'GEL', '{Astro}', 'corporate', 'https://klinika.example', null, null, null, null, null, null, null),
  (5, 'website', 'pending', 'ფოტოგრაფის პორტფოლიო', 'მინიმალისტური პორტფოლიო გალერეებით, მარტივი მართვის პანელითა და საკონტაქტო ფორმით.', 600, 'GEL', '{Next.js,Sanity}', 'portfolio', 'https://kadri.example', 'Vercel', 400, null, null, null, null, null),
  -- Mobile apps
  (6, 'mobile_app', 'approved', 'ხარჯების აღრიცხვა', 'პირადი ხარჯების აპლიკაცია კატეგორიებით, თვიური ლიმიტებითა და გრაფიკებით. მუშაობს ინტერნეტის გარეშეც.', 3200, 'USD', '{Flutter,Firebase}', null, null, null, null, 260, 'both', 12500, null, null),
  (7, 'mobile_app', 'approved', 'ქართული სიტყვების თამაში', 'ყოველდღიური სიტყვის გამოცნობა, 4000-სიტყვიანი ლექსიკონი და შედეგების ცხრილი. შემოსავალი რეკლამიდან.', 2400, 'GEL', '{Kotlin}', null, null, null, null, 180, 'android', 21000, null, null),
  (8, 'mobile_app', 'approved', 'ვარჯიშის დღიური', 'ვარჯიშების გეგმა, პროგრესის ჩანაწერი და შეხსენებები. ახალი დიზაინი 2026 წელს.', 1900, 'USD', '{Swift}', null, null, null, null, null, 'ios', 3400, null, null),
  (9, 'mobile_app', 'pending', 'რეცეპტების წიგნი', '300 ქართული კერძის რეცეპტი საყიდლების სიითა და ტაიმერით.', 1500, 'GEL', '{"React Native",Expo}', null, null, null, null, null, 'both', 5200, null, null),
  (10, 'mobile_app', 'pending', 'მცენარეების მოვლა', 'მორწყვის შეხსენებები და 200 ოთახის მცენარის აღწერა. იყიდება კოდთან და დიზაინთან ერთად.', 800, 'USD', '{Flutter}', null, null, null, null, null, 'android', 950, null, null),
  -- Domains
  (11, 'domain', 'approved', 'saxli.example', 'მოკლე და დასამახსოვრებელი სახელი უძრავი ქონების საიტისთვის.', 3500, 'GEL', '{}', null, null, null, null, null, null, null, 'სატესტო რეგისტრატორი', '2027-11-14'),
  (12, 'domain', 'approved', 'ghvino.example', 'დომენი ღვინის მაღაზიისთვის, მარნისთვის ან ღვინის ტურებისთვის.', 2200, 'USD', '{}', null, null, null, null, null, null, null, null, '2027-08-02'),
  (13, 'domain', 'approved', 'kursebi.example', 'დომენი ონლაინ კურსების ან სასწავლო ცენტრისთვის.', 900, 'GEL', '{}', null, null, null, null, null, null, null, 'სატესტო რეგისტრატორი', '2028-01-20'),
  (14, 'domain', 'pending', 'mogzauri.example', 'დომენი ტურისტული სააგენტოსთვის ან სამოგზაურო ბლოგისთვის.', 1400, 'GEL', '{}', null, null, null, null, null, null, null, null, '2027-06-30'),
  (15, 'domain', 'pending', 'avtonawilebi.example', 'დომენი ავტონაწილების მაღაზიისთვის.', 700, 'GEL', '{}', null, null, null, null, null, null, null, 'სატესტო რეგისტრატორი', '2027-09-09'),
  -- Hosting
  (16, 'hosting', 'approved', 'მთის ჰოსტინგი: სტარტი', E'1 საიტი\n10 GB SSD\nუფასო SSL\nყოველდღიური სარეზერვო ასლი', 12, 'GEL', '{cPanel}', null, 'https://mta-hosting.example', null, null, null, null, null, null, null),
  (17, 'hosting', 'approved', 'კოშკი Cloud: VPS', E'2 vCPU\n4 GB RAM\n80 GB NVMe\n24/7 მხარდაჭერა', 45, 'GEL', '{Ubuntu,Docker}', null, 'https://koshki-cloud.example', null, null, null, null, null, null, null),
  (18, 'hosting', 'approved', 'ზღვა სერვერი: WordPress', E'მართული WordPress\n5 საიტი\n50 GB SSD\nავტომატური განახლებები', 15, 'USD', '{WordPress,LiteSpeed}', null, 'https://zghva-server.example', null, null, null, null, null, null, null),
  (19, 'hosting', 'pending', 'ველი ჰოსტი: ბიზნესი', E'ულიმიტო საიტები\n100 GB SSD\nკორპორატიული ფოსტა', 35, 'GEL', '{Plesk}', null, 'https://veli-host.example', null, null, null, null, null, null, null),
  (20, 'hosting', 'pending', 'ღრუბელი პლუს: გამოყოფილი სერვერი', E'8 ბირთვი\n64 GB RAM\n2 × 1 TB NVMe\nDDoS დაცვა', 120, 'USD', '{Linux}', null, 'https://ghrubeli-plus.example', null, null, null, null, null, null, null),
  -- Services
  (21, 'service', 'approved', 'ონლაინ მაღაზიის აწყობა', 'მაღაზია კალათით, გადახდებითა და მართვის პანელით. ვადა: 3-4 კვირა, ერთთვიანი მხარდაჭერით.', 2500, 'GEL', '{Next.js,Shopify}', null, 'https://studia.example', null, null, null, null, null, null, null),
  (22, 'service', 'approved', 'SEO აუდიტი', 'საიტის ტექნიკური შემოწმება, საკვანძო სიტყვების კვლევა და გაუმჯობესების გეგმა.', 350, 'GEL', '{"Search Console"}', null, null, null, null, null, null, null, null, null),
  (23, 'service', 'approved', 'ლოგო და ბრენდის სტილი', 'ლოგოს სამი ვარიანტი, ფერები, შრიფტები და გამოყენების მოკლე წესები.', 600, 'GEL', '{Figma,Illustrator}', null, null, null, null, null, null, null, null, null),
  (24, 'service', 'pending', 'საიტის თარგმნა ინგლისურად და გერმანულად', 'ტექსტების თარგმნა, რედაქტირება და საიტზე განთავსება.', 200, 'GEL', '{}', null, null, null, null, null, null, null, null, null),
  (25, 'service', 'pending', 'საიტის ყოველთვიური მოვლა', 'განახლებები, სარეზერვო ასლები, უსაფრთხოების შემოწმება და მცირე ცვლილებები.', 80, 'USD', '{WordPress}', null, 'https://movla.example', null, null, null, null, null, null, null)
) as v (n, asset_type, status, title, description, price, currency, tech_stack,
  category, live_url, hosting, traffic, revenue, platform, downloads, registrar, expires_on)
on conflict (id) do nothing;

commit;

# Operation: Blackout Protocol – läbimängimise kuvatõmmised

**Versioon:** V3.1.0

**Mäng:** [Avalik mäng](https://herkiaan.com/sql-games/sql-cyber-investigation/)

Allpool on mängu algust, edenemist, SQL-päringuid, tagasisidet ja lõpetamist näitavad kuvatõmmised missioonide järjekorras. **Hoiatus:** viimased pildid avaldavad mängu lõppvastuse.

## 01. Mängu algus – hele teema

Esimeses missioonis tutvun töötajate registri, ülesande, vihjete ja SQL-näitega. Avatud on üks seitsmest andmebaasitabelist.

![Mängu algus – hele teema](Kuvatõmmis01.png)

## 02. Mängu algus – tume teema

Alustan uurimist tumedas teemas. Edenemisriba näitab 15 missiooni ja uurimise algusaeg on 06:00.

![Mängu algus – tume teema](Kuvatõmmis02.png)

## 03. Missioon 2 – esimese päringu tulemus

Esimese missiooni päring SELECT * FROM employees; tagastas 30 töötajat. Järgmises missioonis avaneb intsidentide register; eelmise päringu tulemus jääb nähtavale.

![Missioon 2 – esimese päringu tulemus](Kuvatõmmis03.png)

## 04. Missioon 7 – SQL Autocomplete

Päringu kirjutamisel pakub automaattäide märksõna WHERE. SQL Field Guide aitab tutvuda käskudega ning andmebaasi vaates näen tabeleid ja veerge.

![Missioon 7 – SQL Autocomplete](Kuvatõmmis04.png)

## 05. Missioon 9 – ligipääsuõiguste uurimine

Koostan JOIN- ja WHERE-tingimusega päringu ligipääsuõiguste uurimiseks. Tulemuste paneelis on veel eelmise missiooni COUNT- ja SUM-päringu kokkuvõte. Vajadusel kasutan vihjet.

![Missioon 9 – ligipääsuõiguste uurimine](Kuvatõmmis05.png)

## 06. Missioon 11 – andmebaasi seosed ja märkmed

Uurin andmebaasitabelite seoseid graafilises vaates, kogun tunnistajate ütlustest vihjeid märkmikku ning jälgin 10 lõpetatud missiooni Case Journalis.

![Missioon 11 – andmebaasi seosed ja märkmed](Kuvatõmmis06.png)

## 07. Missioon 11 – edukas auditipäring

Ühendan audit_events ja incidents tabelid, filtreerin kinnitatud sündmused ja järjestan need ajaliselt kahanevalt. LIMIT 3 tagastab kolm viimast kirjet. Roheline tagasiside kinnitab õige lahenduse.

![Missioon 11 – edukas auditipäring](Kuvatõmmis07.png)

## 08. Missioon 13 – tõendi kinnitamine

Kasutan UPDATE ja WHERE käske, et muuta ainult kirje id = 2 staatus väärtuseks confirmed. Esimene kirje jääb draft-olekusse. Mäng kinnitab muudatuse ning 13 missiooni on lõpetatud.

![Missioon 13 – tõendi kinnitamine](Kuvatõmmis08.png)

## 09. Missioon 15 – veateade

Lõpupäringust puudub SELECT-märksõna. Mäng kuvab veateate ja säilitab varasema tulemuse, võimaldades parandada päringut ning uuesti proovida.

![Missioon 15 – veateade](Kuvatõmmis09.png)

## 10. Missioon 15 – vastuse esitamine

Parandatud SQL-päring ühendab kinnitatud tõendi, auditi, töötaja ja intsidendi andmed. Sisestan leitud töötaja täisnime lõppvastuseks.

![Missioon 15 – vastuse esitamine](Kuvatõmmis10.png)

## 11. Mängu lõpp – juhtum lahendatud

Mäng kinnitab õiget lõppvastust ja kõigi 15 missiooni lõpetamist. Uurimine lõpeb kell 07:15.

![Mängu lõpp – juhtum lahendatud](Kuvatõmmis11.png)


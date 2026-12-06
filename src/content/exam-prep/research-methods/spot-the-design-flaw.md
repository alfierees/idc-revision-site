---
title: "Spot the Design Flaw"
subject: research-methods
type: self-test
description: "13 short studies taken from the lectures and the 2023 sample exam. For each one, pick the flaw that weakens its conclusion, then read why every option is right or wrong and how to fix the design."
course: Research Methods
instructor: Orly Idan
semester: 1
year: 1
order: 7
tags:
  - research-methods
  - exam-prep
  - self-test
questions:
  - id: "1"
    title: "1 · The dating app survey"
    text: |
      Julia and Arthur built a dating app designed to match **Jews from around the world**. They ran a user-experience survey among a sample of **young Jews from Israel** and got: voice messages preferred 70%, live video calls 15%, refused to use the app 15%.

      What is the main flaw in how they designed the study?
    options:
      - label: a
        text: |
          The questions were leading
        why: |
          The case doesn't quote a single question, so there's nothing to call leading.
      - label: b
        text: |
          The sample doesn't represent the app's population
        correct: true
        why: |
          The app is for Jews worldwide of every age, but only young Israelis were asked. Results from that group may not hold for the people the app is actually for.
      - label: c
        text: |
          There is no control group
        why: |
          A survey of preferences isn't testing a cause, so it doesn't need one.
      - label: d
        text: |
          A third variable explains the results
        why: |
          No relationship between two variables is being claimed, so there's nothing for a third variable to explain.
    solution: |
      **Flaw:** the [[Sample]] doesn't match the [[Population]], which hurts [[External Validity|external validity]].

      **Fix:** survey a more diverse population (age, gender, country). This is Q3 of the [[PP_01-Sample Exam (2023 Moed B)|2023 sample exam]]; sampling is taught in [[Lec_06-Quantitative Data Collection|Lec 06]].
    related_terms: ["sample", "population", "external-validity"]
  - id: "2"
    title: "2 · An “experiment” on every tech entrepreneur"
    text: |
      To find out what influences entrepreneurs' decisions, researchers "conducted an experiment for the **entire population** of entrepreneurs in the technological sector in the US", quantifying how much each factor mattered. They **compared successful and unsuccessful** entrepreneurs.

      What is the most serious problem with the design?
    options:
      - label: a
        text: |
          The sample is too small to generalise from
        why: |
          They studied the entire population, so size is the one thing that isn't a problem.
      - label: b
        text: |
          The survey suffered from non-response
        why: |
          Nothing in the case says anyone failed to respond.
      - label: c
        text: |
          The questions were biased
        why: |
          No questions are quoted, so there's no wording to judge.
      - label: d
        text: |
          It isn't an experiment: nothing is manipulated and there is no control group
        correct: true
        why: |
          An experiment changes an independent variable for an experimental group and compares it with a control group. Comparing groups that already exist is not an experiment.
    solution: |
      **Flaw:** the method is mislabelled. An [[Experiment]] manipulates the IV and compares an experimental group with a [[Control Group|control group]] ([[Lec_06-Quantitative Data Collection|Lec 06]]).

      **Fix:** describe it as a survey comparing existing groups, or actually manipulate one factor for one group and not for another. This is Q9 of the [[PP_01-Sample Exam (2023 Moed B)|2023 sample exam]].
    related_terms: ["experiment", "control-group"]
  - id: "3"
    title: "3 · Coffee and a long life"
    text: |
      A study followed the coffee habits of 9 million Britons for ten years and found that **people who drank more coffee lived longer**. The researchers then suggested that coffee drinkers **drink fewer sugary drinks**, which are linked to diabetes and clotted blood vessels.

      If someone concluded "coffee makes you live longer", which flaw does the case itself point to?
    options:
      - label: a
        text: |
          The questions were leading
        why: |
          The case describes following habits, not asking loaded questions.
      - label: b
        text: |
          The sample is too small
        why: |
          Nine million people over ten years is a huge sample.
      - label: c
        text: |
          A third variable could explain the link
        correct: true
        why: |
          Fewer sugary drinks could be what lengthens life. If so, coffee and long life move together without coffee causing anything.
      - label: d
        text: |
          The direction is reversed: living longer makes people drink coffee
        why: |
          Directionality is worth asking about with any correlation, but the case itself names another variable, sugary drinks, as the real reason.
    solution: |
      **Flaw:** the [[Third Variable Problem|third variable problem]]: another variable drives both measured ones ([[Lec_05-Variables, Correlation and Causation|Lec 05]]). So the finding is a **positive correlation**, not proof of cause.

      **Fix:** to claim A caused B, show A came first, **rule out alternatives** like a third variable, and use an experimental design ([[Lec_04-Research Problems, Questions and Hypotheses|Lec 04]]). This is Q2 of the [[PP_01-Sample Exam (2023 Moed B)|2023 sample exam]].
    related_terms: ["third-variable-problem", "correlation", "causation"]
  - id: "4"
    title: "4 · Nobody buys the innovative product"
    text: |
      Sales of an innovative online product drop. The team concludes that **"customers are reluctant to buy innovative products"**. Buying it on their site takes **many steps on a complicated website**, and people leave the site part-way through.

      What is wrong with the team's conclusion?
    options:
      - label: a
        text: |
          A third variable, the complicated site, could explain the drop
        correct: true
        why: |
          People may be leaving because buying is hard, not because the product is innovative. The site, not the innovation, could be driving the low sales.
      - label: b
        text: |
          The direction is reversed: low sales make the product innovative
        why: |
          Sales can't make a product innovative, so the reversed direction doesn't make sense here.
      - label: c
        text: |
          Only one person rated the product
        why: |
          The evidence is sales figures, not one person's judgement.
      - label: d
        text: |
          The survey's questions were biased
        why: |
          There was no survey: the team read the sales numbers.
    solution: |
      **Flaw:** the [[Third Variable Problem|third variable problem]]. The deck's answer is "too many steps, a complicated site: people left the website" ([[Lec_05-Variables, Correlation and Causation|Lec 05]]).

      **Fix:** rule out the alternative before blaming the customers, for example by simplifying checkout and seeing whether sales recover.
    related_terms: ["third-variable-problem"]
  - id: "5"
    title: "5 · Entrepreneurs and authority"
    text: |
      A study finds that entrepreneurs show **less respect for authority** than other people. The authors conclude that **running a business wears down people's respect for authority**.

      Which problem should make you doubt that conclusion?
    options:
      - label: a
        text: |
          The sample doesn't represent the population
        why: |
          Nothing in the case says who was sampled or how.
      - label: b
        text: |
          The interview questions were leading
        why: |
          No questions are quoted.
      - label: c
        text: |
          Non-response: unhappy entrepreneurs didn't answer
        why: |
          Nothing in the case mentions who did or didn't respond.
      - label: d
        text: |
          The direction could run the other way
        correct: true
        why: |
          People who already have no respect for authority may be the ones who choose entrepreneurship. The data can't tell which came first.
    solution: |
      **Flaw:** the [[Directionality Problem|directionality problem]]: two variables are linked, but we can't say which causes which. The deck's own example: "entrepreneurs have no respect for authority, **or** people with no respect for authority choose entrepreneurship" ([[Lec_05-Variables, Correlation and Causation|Lec 05]]).

      **Fix:** show which came first, for example by measuring attitudes **before** people start a business ([[Lec_04-Research Problems, Questions and Hypotheses|Lec 04]]: A must occur before B).
    related_terms: ["directionality-problem", "causation"]
  - id: "6"
    title: "6 · Mentors, accelerators or a degree?"
    text: |
      A study counts 300 entrepreneurs for each kind of support. Unicorns: **100** of those with mentors, **120** of those with accelerators, **170** of those who took academic courses. The tempting conclusion: "don't bother with mentors or accelerators, go to university".

      You then learn that the findings are **insignificant**, the sample was **Excellency Program students**, and they took the support **at least two years after launching**. What is the problem?
    options:
      - label: a
        text: |
          Nothing: 170 against 100 is a clear difference
        why: |
          The findings are insignificant, so the gap could be chance.
      - label: b
        text: |
          300 per group is too small to say anything
        why: |
          The issue is who was studied and when, not how many.
      - label: c
        text: |
          A special sample and late support, so the result can't be generalised
        correct: true
        why: |
          Excellency students aren't typical entrepreneurs, and support that came two years after launch may not have influenced how the venture turned out.
      - label: d
        text: |
          The questions were leading
        why: |
          The data are counts of outcomes, not answers to questions.
    solution: |
      **Flaw:** you **cannot generalise**: the sample is too specific, the result isn't significant, and the timing means the support may not have caused the outcome ([[Lec_05-Variables, Correlation and Causation|Lec 05]], the worked case "what support helps a startup?").

      **Fix:** repeat the study with a representative sample, measure support **before** the outcome, and only draw conclusions from significant results.
    related_terms: ["generalizability", "external-validity", "sample"]
  - id: "7"
    title: "7 · A question about new technology"
    text: |
      A company's questionnaire asks staff: **"Do you think the new technology is a complete waste of time and resources?"**

      What is the main flaw?
    options:
      - label: a
        text: |
          Non-response: some staff won't answer
        why: |
          That can happen in any survey, but the problem here is visible in the wording itself.
      - label: b
        text: |
          The wording is biased
        correct: true
        why: |
          "A complete waste of time and resources" implies the technology is useless and nudges people towards agreeing.
      - label: c
        text: |
          There is no control group
        why: |
          A questionnaire about opinions doesn't need one.
      - label: d
        text: |
          A third variable explains the answers
        why: |
          No relationship between variables is being claimed.
    solution: |
      **Flaw:** a [[Biased Question|biased question]] ([[Lec_09-Course Summary|Lec 09]], the bias table: "implies it is useless").

      **Fix:** ask neutrally, for example a rating of how useful staff find the new technology. Lec 07's rule: avoid questions that push the respondent to an answer ([[Lec_07-Questionnaire Design|Lec 07]]).
    related_terms: ["biased-question", "bias"]
  - id: "8"
    title: "8 · Type and form of ice cream"
    text: |
      A questionnaire asks: **"What is your favorite type and form of ice cream?"**

      What is wrong with this question?
    options:
      - label: a
        text: |
          It asks two things at once
        correct: true
        why: |
          "Type" and "form" are separate questions. Someone with a favourite flavour but no favourite form can't answer cleanly, and you can't tell which part an answer refers to.
      - label: b
        text: |
          It is a leading question
        why: |
          It doesn't push you towards any particular answer.
      - label: c
        text: |
          It uses unfamiliar language
        why: |
          The words are plain. The deck's unfamiliar-language example is "the countermeasures stipulated on the consumption of gelato".
      - label: d
        text: |
          The sample is unrepresentative
        why: |
          The case is about the wording of one question, not about who was asked.
    solution: |
      **Flaw:** two questions in one. It's the deck's own bad example for the rule "don't ask several things at once" ([[Lec_07-Questionnaire Design|Lec 07]]).

      **Fix:** split it into two questions: favourite type, then favourite form.
    related_terms: ["biased-question"]
  - id: "9"
    title: "9 · An interview about keeping up"
    text: |
      An interviewer asks an older employee: **"Do you think your age will be a hindrance in keeping up?"**

      What is the flaw?
    options:
      - label: a
        text: |
          The interview is too structured
        why: |
          The problem is what this one question assumes, whatever the interview type.
      - label: b
        text: |
          Snowball sampling biased the sample
        why: |
          The case says nothing about how the interviewee was recruited.
      - label: c
        text: |
          The direction could run the other way
        why: |
          No relationship between two variables is being tested.
      - label: d
        text: |
          It is a leading question
        correct: true
        why: |
          It implies that age is a problem and invites the interviewee to agree.
    solution: |
      **Flaw:** a leading interview question ([[Lec_09-Course Summary|Lec 09]], the bias table: "implies age is a problem"). [[Lec_08-Qualitative Data and Interviews|Lec 08]] warns that less structured interviews carry a "risk of leading questions if inexperienced".

      **Fix:** ask an open, neutral question, such as how the employee is finding the pace of the work.
    related_terms: ["bias", "unstructured-interview"]
  - id: "10"
    title: "10 · The job satisfaction survey"
    text: |
      A company sends all employees a job satisfaction survey. **Unhappy employees are less likely to answer it.** The results show high satisfaction.

      Why can't the company trust the result?
    options:
      - label: a
        text: |
          Non-response: the people who answered aren't like those who didn't
        correct: true
        why: |
          If unhappy staff stay silent, the answers over-represent happy staff and satisfaction looks higher than it is.
      - label: b
        text: |
          The questions were biased
        why: |
          No question is quoted. The bias here comes from who answers, not from how anything was asked.
      - label: c
        text: |
          It should have been an experiment
        why: |
          Measuring satisfaction doesn't need a manipulation, and a survey suits it.
      - label: d
        text: |
          A third variable explains the result
        why: |
          No relationship between two variables is being claimed.
    solution: |
      **Flaw:** non-response bias: "results do not reflect all employees" ([[Lec_09-Course Summary|Lec 09]], the bias table). [[Bias]] can enter through the sample as well as through the questions.

      **Fix:** make it easy and safe for everyone to answer, follow up with people who didn't, and report the response rate.
    related_terms: ["bias", "sample"]
  - id: "11"
    title: "11 · City shoppers only"
    text: |
      A company wants to know what **consumers** think of a product. Its survey includes **only urban residents**.

      What is the flaw?
    options:
      - label: a
        text: |
          There is no control group
        why: |
          A survey of opinions isn't testing a cause.
      - label: b
        text: |
          The questions were leading
        why: |
          No question is quoted.
      - label: c
        text: |
          Only one person judged the answers
        why: |
          Nothing in the case says how answers were judged.
      - label: d
        text: |
          The sample doesn't represent the population
        correct: true
        why: |
          Rural consumers are part of the population but were left out, so the results may not hold for them.
    solution: |
      **Flaw:** a biased [[Sample]] that is "not representative of rural consumers" ([[Lec_09-Course Summary|Lec 09]], the bias table). Only [[Random Sampling|random sampling]] gives every unit an equal chance of selection ([[Lec_06-Quantitative Data Collection|Lec 06]]).

      **Fix:** sample from the whole consumer population, urban and rural.
    related_terms: ["sample", "random-sampling", "bias"]
  - id: "12"
    title: "12 · Asking interviewees to recommend others"
    text: |
      A researcher studying a **hard-to-reach group** interviews a few members, then asks each of them to **recommend the next people** to interview.

      What is the main weakness of this way of recruiting?
    options:
      - label: a
        text: |
          It is a leading question
        why: |
          This is about how people are recruited, not how they are questioned.
      - label: b
        text: |
          It introduces bias into the sample
        correct: true
        why: |
          Who gets interviewed depends on who the first people know, so the sample isn't chosen independently.
      - label: c
        text: |
          The sample is too large for qualitative research
        why: |
          A few interviewees plus their recommendations stays small.
      - label: d
        text: |
          It can't reach hard-to-access groups
        why: |
          The opposite: reaching hard-to-access, highly defined groups is the method's advantage.
    solution: |
      **Flaw:** [[Snowball Sampling|snowball sampling]] "introduces bias into the sample", even though it "reaches hard-to-access, highly defined groups" ([[Lec_08-Qualitative Data and Interviews|Lec 08]]).

      **Fix:** where possible, also recruit by advertising (notices, forums, group chats), which the deck says "reduces population bias", and aim for variety in age, gender, education and experience.
    related_terms: ["snowball-sampling", "bias"]
  - id: "13"
    title: "13 · One judge for the meal"
    text: |
      To test whether a new dish is good, a restaurant relies on **one person's verdict**: they tasted it and called it delicious.

      What is the weakness in how the dish was judged?
    options:
      - label: a
        text: |
          Non-response
        why: |
          Everyone who was asked, one person, answered.
      - label: b
        text: |
          A third variable explains the verdict
        why: |
          No relationship between two variables is being tested.
      - label: c
        text: |
          One rater's judgement may be biased, so inter-rater reliability is missing
        correct: true
        why: |
          One person may be biased about a meal. Several raters who agree make the judgement trustworthy.
      - label: d
        text: |
          The questions were leading
        why: |
          No question is quoted.
    solution: |
      **Flaw:** no [[Inter-Rater Reliability|inter-rater reliability]]. The deck's example: "You may be biased about a meal, but six more people are unlikely to agree it is delicious if it is not" ([[Lec_05-Variables, Correlation and Causation|Lec 05]]).

      **Fix:** have several people rate it independently and check that they agree.
    related_terms: ["inter-rater-reliability", "bias"]
---

> [!info] How to use this page
> Every case is a study from the lectures (Lec 04 to Lec 09) or the [[PP_01-Sample Exam (2023 Moed B)|2023 sample exam]], shortened. Read it, name the flaw **before** you look at the options (it's the exam's favourite question: "how should they improve the study?"), then click your answer. Every option explains itself, and **Show working** gives the fix and where the course teaches it. The explanations are written from the lecture notes, not by the lecturer.

## The flaws to look for

| Flaw | The clue in the case | The fix |
|---|---|---|
| Sample doesn't represent the [[Population\|population]] | The study is for one group but samples a narrower one (young Israelis, city residents) | A broader, more representative sample ([[Lec_06-Quantitative Data Collection\|Lec 06]], [[Lec_09-Course Summary\|Lec 09]]) |
| Not really an [[Experiment\|experiment]] | Called an experiment, but nothing is manipulated and there's no [[Control Group\|control group]] | Manipulate the IV for one group only, or call it a survey ([[Lec_06-Quantitative Data Collection\|Lec 06]]) |
| [[Third Variable Problem\|Third variable]] | Something else could drive both variables (sugary drinks, a complicated site) | Rule out alternative explanations ([[Lec_05-Variables, Correlation and Causation\|Lec 05]]) |
| [[Directionality Problem\|Direction]] | The cause could run the other way | Show which came first ([[Lec_05-Variables, Correlation and Causation\|Lec 05]]) |
| Special sample or wrong timing | An unusual group (Excellency students), insignificant results, support given after the outcome | Don't generalise; repeat with a proper sample and timing ([[Lec_05-Variables, Correlation and Causation\|Lec 05]]) |
| [[Biased Question\|Biased or badly worded question]] | Wording that pushes an answer, or two questions in one | Neutral wording, one question at a time ([[Lec_07-Questionnaire Design\|Lec 07]], [[Lec_09-Course Summary\|Lec 09]]) |
| Non-response | Some kinds of people are less likely to answer | Follow up; report the response rate ([[Lec_09-Course Summary\|Lec 09]]) |
| [[Snowball Sampling\|Snowball]] recruitment | Interviewees recommend the next interviewees | Add advertising; aim for variety ([[Lec_08-Qualitative Data and Interviews\|Lec 08]]) |
| One rater | A single person's judgement | Several raters who agree, for [[Inter-Rater Reliability\|inter-rater reliability]] ([[Lec_05-Variables, Correlation and Causation\|Lec 05]]) |

For the steps to answer these questions in the exam, see section D of the [[Exam Question Playbook]].

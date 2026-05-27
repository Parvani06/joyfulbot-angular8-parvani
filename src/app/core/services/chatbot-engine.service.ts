import { Injectable } from '@angular/core';
import { Course } from '../models/course.model';
import { AppStateService } from '../state/app-state.service';
import { ChatbotResponse } from '../models/interfaces/chatbot-response.interface';
import { IntentType } from '../models/interfaces/intent-type.enum';

@Injectable({
  providedIn: 'root'
})
export class ChatbotEngineService {

  private readonly knowledgeBase: { [topic: string]: string } = {
    ai: 'Artificial Intelligence is the simulation of human intelligence in machines.',
    'artificial intelligence': 'Artificial Intelligence is the simulation of human intelligence in machines.',
    'data structures': 'Data structures are ways to organize and store data efficiently.',
    'machine learning': 'Machine learning is a subset of AI that learns from data.',
    angular: 'Angular is a framework for building structured, scalable web applications.',
    typescript: 'TypeScript is JavaScript with static typing, which helps catch mistakes earlier.'
  };

  private readonly jokes: string[] = [
    'Why do programmers prefer dark mode? Because light attracts bugs.',
    'I told my computer I needed a break. It said, "No problem, I will go to sleep."'
  ];

  constructor(private appStateService: AppStateService) { }

  processMessage(input: string): ChatbotResponse {
    const message = this.normalize(input);
    const intent = this.detectIntent(message);

    return {
      intent: intent,
      text: this.handleIntent(intent, message)
    };
  }

  private detectIntent(input: string): IntentType {
    if (this.isUnenrollmentAction(input)) {
      return IntentType.UnenrollmentAction;
    }

    if (this.isEnrollmentAction(input)) {
      return IntentType.EnrollmentAction;
    }

    if (this.isProgressQuery(input)) {
      return IntentType.Progress;
    }

    if (this.isCourseListingQuery(input)) {
      return IntentType.CourseListing;
    }

    if (this.isEnrolledCoursesQuery(input)) {
      return IntentType.EnrolledCourses;
    }

    if (this.isGreeting(input)) {
      return IntentType.Greeting;
    }

    if (this.isDateTimeQuery(input)) {
      return IntentType.DateTime;
    }

    if (this.isEducationalQuestion(input)) {
      return IntentType.EducationalQuestion;
    }

    if (this.isFunRequest(input)) {
      return IntentType.Fun;
    }

    if (this.isSmallTalk(input)) {
      return IntentType.SmallTalk;
    }

    return IntentType.Fallback;
  }

  private handleIntent(intent: IntentType, input: string): string {
    switch (intent) {
      case IntentType.Greeting:
        return 'Hello! I am JoyfulBot 🤖 How can I help you today?';

      case IntentType.CourseListing:
        return this.formatCourses(this.appStateService.getCoursesSnapshot(), 'Available courses:');

      case IntentType.EnrolledCourses:
        return this.formatCourses(
          this.appStateService.getEnrolledCoursesSnapshot(),
          'Your enrolled courses:',
          'You are not enrolled in any courses yet.'
        );

      case IntentType.Progress:
        return this.handleProgress(input);

      case IntentType.EnrollmentAction:
        return this.handleEnrollment(input);

      case IntentType.UnenrollmentAction:
        return this.handleUnenrollment(input);

      case IntentType.DateTime:
        return this.getCurrentDateTimeText();

      case IntentType.EducationalQuestion:
        return this.getKnowledgeResponse(input);

      case IntentType.SmallTalk:
        return 'I am here and ready to help with courses, enrollment, or study questions.';

      case IntentType.Fun:
        return this.getRandomJoke();

      default:
        return this.getFallbackText();
    }
  }

  private handleEnrollment(input: string): string {
    const courses = this.appStateService.getCoursesSnapshot();
    const enrolledCourses = this.appStateService.getEnrolledCoursesSnapshot();
    const course = this.findCourseInMessage(courses, input);

    if (!course) {
      return 'I could not find that course. Try "show courses" to see available courses.';
    }

    if (enrolledCourses.some((item) => item.id === course.id)) {
      return 'You are already enrolled in ' + course.title + '.';
    }

    this.appStateService.enrollCourse(course.id);
    return 'You are now enrolled in ' + course.title + '.';
  }

  private handleUnenrollment(input: string): string {
    const courses = this.appStateService.getCoursesSnapshot();
    const enrolledCourses = this.appStateService.getEnrolledCoursesSnapshot();
    const course = this.findCourseInMessage(courses, input);

    if (!course) {
      return 'I could not find that course. Try "my courses" to see your enrolled courses.';
    }

    if (!enrolledCourses.some((item) => item.id === course.id)) {
      return 'You are not enrolled in ' + course.title + '.';
    }

    this.appStateService.unenrollCourse(course.id);
    return 'You have been unenrolled from ' + course.title + '.';
  }

  private handleProgress(input: string): string {
    const courses = this.appStateService.getCoursesSnapshot();
    const enrolledCourses = this.appStateService.getEnrolledCoursesSnapshot();
    const course = this.findCourseInMessage(courses, input);

    if (!course) {
      if (!enrolledCourses.length) {
        return 'You are not enrolled in any courses yet.';
      }

      return this.formatProgressList(enrolledCourses);
    }

    const enrolledCourse = enrolledCourses.find((item) => item.id === course.id);

    if (!enrolledCourse) {
      return 'You are enrolled in ' + course.title + '. Progress tracking will be available in the next module upgrade.';
    }

    return 'You are enrolled in ' + enrolledCourse.title + '. Your current progress is ' +
      this.getMockProgress(enrolledCourse) + '%.';
  }

  private isGreeting(input: string): boolean {
    return this.hasAnyWord(input, [
      'hi',
      'hiii',
      'hello',
      'hey',
      'heyy',
      'morning',
      'afternoon',
      'evening'
    ]) || this.includesAny(input, [
      'good morning',
      'good afternoon',
      'good evening',
      'are you there'
    ]);
  }

  private isCourseListingQuery(input: string): boolean {
    return this.includesAny(input, [
      'show courses',
      'show me courses',
      'available courses',
      'list courses',
      'list all courses',
      'course list',
      'what courses are available',
      'which courses are available',
      'show available',
      'list available'
    ]);
  }

  private isEnrolledCoursesQuery(input: string): boolean {
    return this.includesAny(input, [
      'my courses',
      'my course',
      'enrolled courses',
      'which courses am i enrolled in',
      'which courses have i enrolled',
      'what are my courses',
      'what are my enrolled courses'
    ]);
  }

  private isEnrollmentAction(input: string): boolean {
    const normalizedInput = this.normalizeForMatch(input);

    return this.hasAnyWord(input, ['enroll', 'enrol', 'lenroll', 'join', 'add', 'register']) ||
      this.includesAny(normalizedInput, [
        'join course',
        'join',
        'add me to course',
        'add me',
        'register course',
        'register',
        'i want to join',
        'i want to enroll',
        'i want to enrol',
        'lenroll me',
        'enrol me'
      ]);
  }

  private isUnenrollmentAction(input: string): boolean {
    return this.hasAnyWord(input, ['unenroll', 'unenrol', 'drop', 'remove']) ||
      this.includesAny(input, [
        'remove course',
        'drop course',
        'unenroll from',
        'remove me from'
      ]);
  }

  private isProgressQuery(input: string): boolean {
    return this.hasAnyWord(input, ['progress', 'status']) ||
      this.includesAny(input, [
        'my progress',
        'what is my progress',
        'progress in',
        'how am i doing',
        'how am i doing in course',
        'course status'
      ]);
  }

  private isDateTimeQuery(input: string): boolean {
    return this.hasAnyWord(input, ['today', 'date', 'day', 'time']) ||
      this.includesAny(input, [
        'what day is it',
        'today date',
        'current date',
        'current time'
      ]);
  }

  private isEducationalQuestion(input: string): boolean {
    return this.includesAny(input, ['what is', 'explain', 'define']) ||
      !!this.findKnowledgeTopic(input);
  }

  private isSmallTalk(input: string): boolean {
    return this.includesAny(input, [
      'how are you',
      'hey there',
      'hello there',
      'can you help'
    ]);
  }

  private isFunRequest(input: string): boolean {
    return this.includesAny(input, ['joke', 'funny', 'make me laugh']);
  }

  private getKnowledgeResponse(input: string): string {
    const topic = this.findKnowledgeTopic(input);

    if (topic) {
      return this.knowledgeBase[topic];
    }

    const explainedTopic = this.extractExplainedTopic(input);
    if (explainedTopic) {
      return this.toTitleCase(explainedTopic) + ' is a learning topic. I can explain common study topics like AI, data structures, and machine learning.';
    }

    return 'I can explain study topics like AI, data structures, and machine learning.';
  }

  private findKnowledgeTopic(input: string): string | null {
    const topics = Object.keys(this.knowledgeBase);
    return topics.find((topic) => input.indexOf(topic) > -1) || null;
  }

  private extractExplainedTopic(input: string): string {
    return input
      .replace(/\bwhat is\b/g, ' ')
      .replace(/\bexplain\b/g, ' ')
      .replace(/\bdefine\b/g, ' ')
      .replace(/\bplease\b/g, ' ')
      .trim();
  }

  private getRandomJoke(): string {
    return this.jokes[Math.floor(Math.random() * this.jokes.length)] || this.jokes[0];
  }

  private getCurrentDateTimeText(): string {
    const now = new Date();
    return 'Today is ' + now.toDateString() + '. Current time: ' +
      now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.';
  }

  private findCourseInMessage(courses: Course[], input: string): Course | undefined {
    const normalizedInput = this.normalizeForMatch(this.removeIntentKeywords(input));
    const fullInput = this.normalizeForMatch(input);

    return courses.find((course) => {
      const normalizedTitle = this.normalizeForMatch(course.title);

      return fullInput.indexOf(normalizedTitle) > -1 ||
        (!!normalizedInput && (
          normalizedInput.indexOf(normalizedTitle) > -1 ||
          normalizedTitle.indexOf(normalizedInput) > -1
        ));
    });
  }

  private formatCourses(courses: Course[], heading: string, emptyText: string = 'No courses found.'): string {
    if (!courses.length) {
      return emptyText;
    }

    return heading + '\n' + courses
      .map((course) => '- ' + course.title + ' by ' + course.instructor)
      .join('\n');
  }

  private normalize(input: string): string {
    return (input || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  private normalizeForMatch(input: string): string {
    return this.normalize(input).replace(/[^a-z0-9]+/g, ' ').trim();
  }

  private includesAny(input: string, keywords: string[]): boolean {
    return keywords.some((keyword) => input.indexOf(keyword) > -1);
  }

  private hasAnyWord(input: string, words: string[]): boolean {
    const normalizedInput = this.normalizeForMatch(input);
    return words.some((word) => {
      const normalizedWord = this.normalizeForMatch(word);
      return new RegExp('(^|\\s)' + normalizedWord + '(\\s|$)').test(normalizedInput);
    });
  }

  private removeIntentKeywords(input: string): string {
    return input
      .replace(/\bi want to\b/g, ' ')
      .replace(/\bhow am i doing\b/g, ' ')
      .replace(/\bwhat is my\b/g, ' ')
      .replace(/\bplease\b/g, ' ')
      .replace(/\benroll(ed|ment)?\b/g, ' ')
      .replace(/\benrol(led|ment)?\b/g, ' ')
      .replace(/\blenroll\b/g, ' ')
      .replace(/\bunenroll(ed|ment)?\b/g, ' ')
      .replace(/\bunenrol(led|ment)?\b/g, ' ')
      .replace(/\bdrop\b/g, ' ')
      .replace(/\bremove\b/g, ' ')
      .replace(/\badd me to\b/g, ' ')
      .replace(/\badd\b/g, ' ')
      .replace(/\bjoin\b/g, ' ')
      .replace(/\bregister\b/g, ' ')
      .replace(/\bstatus\b/g, ' ')
      .replace(/\bprogress\b/g, ' ')
      .replace(/\btracking\b/g, ' ')
      .replace(/\bdoing\b/g, ' ')
      .replace(/\bme\b/g, ' ')
      .replace(/\bmy\b/g, ' ')
      .replace(/\bcourse\b/g, ' ')
      .replace(/\bin\b/g, ' ')
      .replace(/\bfrom\b/g, ' ')
      .replace(/\bfor\b/g, ' ');
  }

  private formatProgressList(courses: Course[]): string {
    return 'Your course progress:\n' + courses
      .map((course) => '- ' + course.title + ': ' + this.getMockProgress(course) + '%')
      .join('\n');
  }

  private getMockProgress(course: Course): number {
    if (this.normalizeForMatch(course.title) === 'angular basics') {
      return 60;
    }

    if (typeof course.progress === 'number' && course.progress >= 20 && course.progress <= 40) {
      return course.progress;
    }

    const progressByCourseId: { [courseId: string]: number } = {
      'course-advanced-typescript': 35,
      'course-data-structures': 30,
      'course-web-architecture': 25,
      'course-system-design-basics': 20
    };

    return progressByCourseId[course.id] || 25;
  }

  private getFallbackText(): string {
    return 'I can help you with courses, enrollment, progress tracking, or general questions.';
  }

  private toTitleCase(input: string): string {
    return input.replace(/\w\S*/g, (word) =>
      word.charAt(0).toUpperCase() + word.substr(1).toLowerCase()
    );
  }
}

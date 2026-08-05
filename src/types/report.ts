export interface StudentMetric {
  student_id: number
  first_name: string
  last_name: string
  roll_number: string
  total_sessions: number
  present: number
  absent: number
  excused: number
  late: number
  percentage: number
}

export interface ClassReportResponse {
  class_id: number
  class_name: string
  subject_id: number | null
  start_date: string | null
  end_date: string | null
  students_metrics: StudentMetric[]
}

export interface SubjectMetric {
  subject_id: number
  subject_name: string
  subject_code: string
  total_sessions: number
  present: number
  absent: number
  excused: number
  late: number
  percentage: number
}

export interface StudentReportResponse {
  student_id: number
  first_name: string
  last_name: string
  roll_number: string
  overall_percentage: number
  start_date: string | null
  end_date: string | null
  subject_wise_metrics: SubjectMetric[]
}

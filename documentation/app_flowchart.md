flowchart TD
    Start[User navigates to dashboard customers page] --> UploadForm[Render CustomerUploadForm]
    UploadForm --> ManualEntry[User enters phone manually]
    UploadForm --> CSVUpload[User uploads CSV]
    ManualEntry --> SubmitManual[Submit manual entry]
    CSVUpload --> SubmitCSV[Submit CSV file]
    SubmitManual --> APIProcess[API customers upload route]
    SubmitCSV --> APIProcess
    APIProcess --> ParseCSV[Parse CSV rows]
    ParseCSV --> ValidatePhone[Validate phone number]
    APIProcess --> ValidatePhone
    ValidatePhone --> SaveDB[Save valid record to database]
    SaveDB --> Response[Return response summary]
    Response --> UIUpdate[Frontend updates and refreshes list]
    UIUpdate --> DisplayList[Display customers grouped by state]
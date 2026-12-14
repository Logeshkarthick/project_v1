*** Settings ***
Resource    ../resources/resource.robot
Resource    ../resources/navigation.resource

*** Test Cases ***
Verify Navigation Flow

    Open Application

    Login To Application
    ...    ${USERNAME}
    ...    ${PASSWORD}

    Sleep    5s

    Open Home Screen

    Open Holiday Screen

    Open Projects Screen

    Open Issue Center Screen

    Open Timesheet Screen

    Open Timesheet Tab
    ...    My Entries

    Open Timesheet Tab
    ...    My Approval

    Open Timesheet Tab
    ...    Team Entries

    Capture Page Screenshot

    Close Browser
*** Settings ***
Resource    ../resources/resource.robot
Resource    ../resources/general_settings.resource

*** Test Cases ***
Verify General Settings And Workday Configuration

    Open Application

    Login To Application
    ...    ${USERNAME}
    ...    ${PASSWORD}

    Open Settings Page

    Update General Settings

    Open Workday Tab

    Open Time Entry Tab

    Update Maximum Allowable Hours Per Day

    Open User Specific Configuration Tab

    Open SLA Management Tab

    Select Approver Level Two

    Save SLA Management

    Capture Page Screenshot

    Close Browser